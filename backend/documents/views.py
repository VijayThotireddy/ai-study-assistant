import logging

from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser

from pypdf.errors import PdfReadError

from .models import Document, ChatMessage

from .serializers import (
    DocumentSerializer,
    PDFUploadSerializer,
    QuestionSerializer,
    ChatMessageSerializer
)

from .rag_service import (
    ingest_pdf,
    ask_document,
    delete_document_vectors
)

logger = logging.getLogger(__name__)

class DocumentListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        documents = Document.objects.filter(
            user=request.user
        ).order_by("-uploaded_at")

        return Response(
            DocumentSerializer(documents, many=True).data
        )

class DocumentUploadView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        serializer = PDFUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        file = serializer.validated_data["file"]

        document = Document.objects.create(
            user=request.user,
            title=file.name[:255]
        )

        try:
            chunk_count = ingest_pdf(
                file,
                request.user.id,
                document.id
            )

        except Exception as exc:
            logger.exception("PDF ingestion failed")

            try:
                delete_document_vectors(
                    request.user.id,
                    document.id
                )
            except Exception:
                logger.exception("Vector cleanup failed")

            document.delete()

            if isinstance(exc, (ValueError, PdfReadError)):
                return Response(
                    {"error": str(exc)},
                    status=status.HTTP_400_BAD_REQUEST
                )

            return Response(
                {"error": "PDF processing failed."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        return Response(
            {
                "message": "PDF uploaded successfully.",
                "document": DocumentSerializer(document).data,
                "chunks_created": chunk_count
            },
            status=status.HTTP_201_CREATED
        )

class AskDocumentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, document_id):
        document = get_object_or_404(
            Document,
            id=document_id,
            user=request.user
        )

        serializer = QuestionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        question = serializer.validated_data["question"]

        try:
            result = ask_document(
                question,
                request.user.id,
                document.id
            )

        except Exception:
            logger.exception("Question answering failed")

            return Response(
                {"error": "AI service unavailable. Try again."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        chat = ChatMessage.objects.create(
            document=document,
            question=question,
            answer=result["answer"],
            sources=result["sources"]
        )

        return Response(
            ChatMessageSerializer(chat).data,
            status=status.HTTP_201_CREATED
        )

class ChatHistoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, document_id):
        document = get_object_or_404(
            Document,
            id=document_id,
            user=request.user
        )

        messages = document.messages.all()

        return Response(
            ChatMessageSerializer(messages, many=True).data
        )

class DocumentDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, document_id):
        document = get_object_or_404(
            Document,
            id=document_id,
            user=request.user
        )

        try:
            delete_document_vectors(
                request.user.id,
                document.id
            )
        except Exception:
            logger.exception("Vector deletion failed")
            return Response(
                {"error": "Document deletion failed."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        document.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )
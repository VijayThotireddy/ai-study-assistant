from rest_framework import serializers
from .models import Document, ChatMessage

class DocumentSerializer(serializers.ModelSerializer):

    class Meta:
        model = Document
        fields = [
            "id",
            "title",
            "uploaded_at"
        ]
        read_only_fields = fields

class PDFUploadSerializer(serializers.Serializer):
    file = serializers.FileField()

    def validate_file(self, value):
        if not value.name.lower().endswith(".pdf"):
            raise serializers.ValidationError(
                "Only PDF files are allowed."
            )

        if value.size > 10 * 1024 * 1024:
            raise serializers.ValidationError(
                "Maximum file size is 10 MB."
            )

        if value.read(5) != b"%PDF-":
            raise serializers.ValidationError(
                "Invalid PDF file."
            )

        value.seek(0)

        return value

class QuestionSerializer(serializers.Serializer):
    question = serializers.CharField(
        max_length=2000,
        allow_blank=False,
        trim_whitespace=True
    )

class ChatMessageSerializer(serializers.ModelSerializer):

    class Meta:
        model = ChatMessage
        fields = [
            "id",
            "question",
            "answer",
            "sources",
            "created_at"
        ]
        read_only_fields = fields
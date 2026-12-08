from django.urls import path

from .views import (
    DocumentListView,
    DocumentUploadView,
    AskDocumentView,
    ChatHistoryView,
    DocumentDeleteView
)

urlpatterns = [
    path("", DocumentListView.as_view(), name="document-list"),

    path("upload/", DocumentUploadView.as_view(), name="upload"),

    path(
        "<int:document_id>/ask/",
        AskDocumentView.as_view(),
        name="ask"
    ),

    path(
        "<int:document_id>/history/",
        ChatHistoryView.as_view(),
        name="history"
    ),

    path(
        "<int:document_id>/delete/",
        DocumentDeleteView.as_view(),
        name="delete"
    ),
]
from django.urls import path
from .views import TransactionListCreateView, TransactionRetrieveUpdateDestroyView

urlpatterns = [
    path("transactions/", TransactionListCreateView.as_view()),
    path("transactions/<str:id>/", TransactionRetrieveUpdateDestroyView.as_view()),
]
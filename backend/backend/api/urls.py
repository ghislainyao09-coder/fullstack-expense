from django.urls import path
from .views import (
    LoginView, LogoutView, RegisterView,
    TransactionListCreateView, TransactionRetrieveUpdateDestroyView,
)

urlpatterns = [
    path("auth/register/", RegisterView.as_view()),
    path("auth/login/", LoginView.as_view()),
    path("auth/logout/", LogoutView.as_view()),
    path("transactions/", TransactionListCreateView.as_view()),
    path("transactions/<str:id>/", TransactionRetrieveUpdateDestroyView.as_view()),
]
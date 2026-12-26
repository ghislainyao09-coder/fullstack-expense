from django.contrib.auth.models import User
from django.db import transaction
from django.db.models import Sum
from rest_framework import generics
from rest_framework.authtoken.models import Token
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from .models import Transaction
from .serializers import RegisterSerializer, TransactionSerializer


def lock_user(user):
    # Empêche deux requêtes simultanées de dépenser le même solde
    User.objects.select_for_update().get(pk=user.pk)


class MyTransactions:
    serializer_class = TransactionSerializer

    def get_queryset(self):
        return Transaction.objects.filter(user=self.request.user)


class TransactionListCreateView(MyTransactions, generics.ListCreateAPIView):
    def create(self, request, *args, **kwargs):
        with transaction.atomic():
            lock_user(request.user)
            return super().create(request, *args, **kwargs)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class TransactionRetrieveUpdateDestroyView(MyTransactions, generics.RetrieveUpdateDestroyAPIView):
    lookup_field = 'id'

    def update(self, request, *args, **kwargs):
        with transaction.atomic():
            lock_user(request.user)
            return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        with transaction.atomic():
            lock_user(request.user)
            return super().destroy(request, *args, **kwargs)

    def perform_destroy(self, instance):
        balance = self.get_queryset().aggregate(total=Sum('amount'))['total'] or 0
        if instance.amount > 0 and balance - instance.amount < 0:
            raise ValidationError({"detail": "Impossible : supprimez d'abord des dépenses, sinon le solde deviendrait négatif."})
        instance.delete()


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        token = Token.objects.create(user=serializer.save())
        return Response({"token": token.key}, status=201)


class LoginView(ObtainAuthToken):
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]


class LogoutView(APIView):
    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response(status=204)

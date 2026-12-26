from django.db.models import Sum
from rest_framework import generics
from rest_framework.exceptions import ValidationError
from .models import Transaction
from .serializers import TransactionSerializer

class TransactionListCreateView(generics.ListCreateAPIView):
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer

class TransactionRetrieveUpdateDestroyView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer
    lookup_field = 'id'

    def perform_destroy(self, instance):
        balance = Transaction.objects.aggregate(total=Sum('amount'))['total'] or 0
        if instance.amount > 0 and balance - instance.amount < 0:
            raise ValidationError({"detail": "Impossible : supprimez d'abord des dépenses, sinon le solde deviendrait négatif."})
        instance.delete()
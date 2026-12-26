from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.db.models import Sum
from rest_framework import serializers
from .models import Transaction

class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model=Transaction
        fields=['id','text','amount','created_at']
        read_only_fields=['id','created_at']

    def validate_amount(self, amount):
        if amount == 0:
            raise serializers.ValidationError("Le montant ne peut pas être zéro.")

        others = Transaction.objects.filter(user=self.context['request'].user)
        if self.instance:
            others = others.exclude(pk=self.instance.pk)
        balance = others.aggregate(total=Sum('amount'))['total'] or 0

        # Revenu ajouté ou augmenté : toujours autorisé
        old_amount = self.instance.amount if self.instance else 0
        if amount < old_amount and balance + amount < 0:
            raise serializers.ValidationError(
                f"Solde insuffisant : {max(balance, 0):.2f} fcfa disponibles."
            )
        return amount


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'password']

    def validate(self, data):
        validate_password(data['password'], User(username=data['username']))
        return data

    def create(self, data):
        return User.objects.create_user(**data)

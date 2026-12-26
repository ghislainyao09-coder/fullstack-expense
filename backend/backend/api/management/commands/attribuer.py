from django.contrib.auth.models import User
from django.core.management.base import BaseCommand, CommandError

from api.models import Transaction


class Command(BaseCommand):
    help = "Donne les anciennes transactions (sans propriétaire) à un utilisateur"

    def add_arguments(self, parser):
        parser.add_argument('username')

    def handle(self, *args, **options):
        user = User.objects.filter(username=options['username']).first()
        if not user:
            raise CommandError("Utilisateur introuvable : créez d'abord le compte.")
        total = Transaction.objects.filter(user=None).update(user=user)
        self.stdout.write(f"{total} transaction(s) attribuée(s) à {user.username}")

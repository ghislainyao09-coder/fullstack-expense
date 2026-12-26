from django.conf import settings
from django.db import models

import uuid
class Transaction(models.Model):
    id=models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False)
    # null : les anciennes transactions n'ont pas encore de propriétaire
    user=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.CASCADE,
                           related_name='transactions',null=True,blank=True)
    text=models.CharField(max_length=255)
    amount=models.DecimalField(max_digits=10,decimal_places=2)
    created_at=models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering=['-created_at']
    def __str__(self):
        return f"{self.text}  ({self.amount})"
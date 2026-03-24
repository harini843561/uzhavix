from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    FARMER = 'farmer'
    CUSTOMER = 'customer'
    ROLE_CHOICES = [(FARMER, 'Farmer'), (CUSTOMER, 'Customer')]
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default=CUSTOMER)
    mobile = models.CharField(max_length=15, unique=True, null=True, blank=True)
    district = models.CharField(max_length=100, blank=True)

class FarmerProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='farmer_profile')
    village = models.CharField(max_length=100, blank=True)
    # NEW: Farmer story fields
    story = models.TextField(blank=True, help_text="Farmer's personal journey and story")
    farming_since = models.PositiveIntegerField(null=True, blank=True, help_text="Year farming started")
    profile_photo = models.ImageField(upload_to='farmers/', blank=True, null=True)
    speciality = models.CharField(max_length=200, blank=True, help_text="e.g. Organic vegetables, Rice farming")

    def __str__(self):
        return self.user.username
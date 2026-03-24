from django.urls import path
from .views import RegisterView, ProfileView, UpdateStoryView, FarmerStoriesView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('profile/', ProfileView.as_view(), name='profile'),
    path('story/', UpdateStoryView.as_view(), name='update-story'),
    path('farmer-stories/', FarmerStoriesView.as_view(), name='farmer-stories'),
]
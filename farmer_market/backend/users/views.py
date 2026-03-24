from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import User, FarmerProfile
from .serializers import RegisterSerializer, UserSerializer, FarmerProfileSerializer

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

class ProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user, context={'request': request})
        return Response(serializer.data)

class UpdateStoryView(APIView):
    """Farmer can update their story and profile details"""
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request):
        if request.user.role != 'farmer':
            return Response({'error': 'Only farmers can update story'}, status=403)
        profile, _ = FarmerProfile.objects.get_or_create(user=request.user)
        serializer = FarmerProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

class FarmerStoriesView(APIView):
    """Returns all farmer stories for the home page featured section"""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        district = request.query_params.get('district')
        farmers = User.objects.filter(role='farmer').select_related('farmer_profile')
        if district:
            farmers = farmers.filter(district=district)
        data = []
        for farmer in farmers:
            if hasattr(farmer, 'farmer_profile') and farmer.farmer_profile.story:
                profile = farmer.farmer_profile
                data.append({
                    'id': farmer.id,
                    'username': farmer.username,
                    'district': farmer.district,
                    'village': profile.village,
                    'story': profile.story,
                    'farming_since': profile.farming_since,
                    'speciality': profile.speciality,
                    'profile_photo': request.build_absolute_uri(profile.profile_photo.url) if profile.profile_photo else '',
                })
        return Response(data)
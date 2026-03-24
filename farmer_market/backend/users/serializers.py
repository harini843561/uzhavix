from rest_framework import serializers
from .models import User, FarmerProfile

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    village = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'password', 'email', 'role', 'mobile', 'district', 'village']

    def create(self, validated_data):
        village = validated_data.pop('village', '')
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        if user.role == User.FARMER:
            FarmerProfile.objects.create(user=user, village=village)
        return user

class FarmerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = FarmerProfile
        fields = ['village', 'story', 'farming_since', 'profile_photo', 'speciality']

class UserSerializer(serializers.ModelSerializer):
    village = serializers.SerializerMethodField()
    story = serializers.SerializerMethodField()
    farming_since = serializers.SerializerMethodField()
    speciality = serializers.SerializerMethodField()
    profile_photo = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role', 'mobile', 'district',
                  'village', 'story', 'farming_since', 'speciality', 'profile_photo']

    def get_village(self, obj):
        if obj.role == User.FARMER and hasattr(obj, 'farmer_profile'):
            return obj.farmer_profile.village
        return ''

    def get_story(self, obj):
        if obj.role == User.FARMER and hasattr(obj, 'farmer_profile'):
            return obj.farmer_profile.story
        return ''

    def get_farming_since(self, obj):
        if obj.role == User.FARMER and hasattr(obj, 'farmer_profile'):
            return obj.farmer_profile.farming_since
        return None

    def get_speciality(self, obj):
        if obj.role == User.FARMER and hasattr(obj, 'farmer_profile'):
            return obj.farmer_profile.speciality
        return ''

    def get_profile_photo(self, obj):
        if obj.role == User.FARMER and hasattr(obj, 'farmer_profile'):
            if obj.farmer_profile.profile_photo:
                request = self.context.get('request')
                if request:
                    return request.build_absolute_uri(obj.farmer_profile.profile_photo.url)
        return ''
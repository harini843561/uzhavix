from rest_framework import serializers
from .models import Product, Category

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'

class ProductSerializer(serializers.ModelSerializer):
    farmer_name = serializers.SerializerMethodField()
    farmer_village = serializers.SerializerMethodField()
    farmer_story = serializers.SerializerMethodField()
    farmer_speciality = serializers.SerializerMethodField()
    average_rating = serializers.SerializerMethodField()
    category_name = serializers.SerializerMethodField()
    # FIX: Use absolute URL so React can always find the image
    image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = ['id', 'name', 'description', 'price_per_kg', 'quantity_kg',
                  'image', 'district', 'village', 'created_at',
                  'farmer', 'farmer_name', 'farmer_village',
                  'farmer_story', 'farmer_speciality',
                  'category', 'category_name', 'average_rating']
        read_only_fields = ['farmer', 'district', 'village']

    def get_image(self, obj):
        # Returns full absolute URL like http://localhost:8000/media/products/tomato.jpg
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return f'http://localhost:8000{obj.image.url}'
        return None

    def get_farmer_name(self, obj):
        return obj.farmer.username

    def get_farmer_village(self, obj):
        if hasattr(obj.farmer, 'farmer_profile'):
            return obj.farmer.farmer_profile.village
        return ''

    def get_farmer_story(self, obj):
        if hasattr(obj.farmer, 'farmer_profile'):
            return obj.farmer.farmer_profile.story
        return ''

    def get_farmer_speciality(self, obj):
        if hasattr(obj.farmer, 'farmer_profile'):
            return obj.farmer.farmer_profile.speciality
        return ''

    def get_average_rating(self, obj):
        return obj.average_rating()

    def get_category_name(self, obj):
        return obj.category.name if obj.category else ''

    def create(self, validated_data):
        request = self.context.get('request')
        validated_data['farmer'] = request.user
        validated_data['district'] = request.user.district
        if hasattr(request.user, 'farmer_profile'):
            validated_data['village'] = request.user.farmer_profile.village
        return super().create(validated_data)
from rest_framework import generics, permissions, filters
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Product, Category
from .serializers import ProductSerializer, CategorySerializer

class IsFarmer(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.role == 'farmer'

class ProductListCreate(generics.ListCreateAPIView):
    serializer_class = ProductSerializer
    permission_classes = [IsFarmer]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'category__name']

    def get_queryset(self):
        qs = Product.objects.all()
        district = self.request.query_params.get('district')
        category = self.request.query_params.get('category')
        if district:
            qs = qs.filter(district=district)
        if category:
            qs = qs.filter(category__name__icontains=category)
        return qs

    def get_serializer_context(self):
        # Pass request so image URLs are absolute
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

class ProductDetail(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [IsFarmer]

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

class FarmerProductList(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        products = Product.objects.filter(farmer=request.user)
        serializer = ProductSerializer(products, many=True, context={'request': request})
        return Response(serializer.data)

class CategoryList(generics.ListCreateAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

class SimilarProductsView(APIView):
    """Returns similar products for recommendation — same category, same district preferred"""
    permission_classes = [permissions.AllowAny]

    def get(self, request, pk):
        try:
            product = Product.objects.get(id=pk)
        except Product.DoesNotExist:
            return Response([])

        # First try: same category + same district (most relevant)
        similar = Product.objects.filter(
            category=product.category,
            district=product.district
        ).exclude(id=pk)[:4]

        # If not enough, fill with same category from other districts
        if similar.count() < 4:
            extra = Product.objects.filter(
                category=product.category
            ).exclude(id=pk).exclude(id__in=similar)[:4 - similar.count()]
            from itertools import chain
            similar = list(chain(similar, extra))

        serializer = ProductSerializer(similar, many=True, context={'request': request})
        return Response(serializer.data)
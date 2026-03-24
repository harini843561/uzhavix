from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, serializers
from .models import Wishlist
from products.serializers import ProductSerializer

class WishlistSerializer(serializers.ModelSerializer):
    product_detail = ProductSerializer(source='product', read_only=True)
    class Meta:
        model = Wishlist
        fields = ['id', 'product', 'product_detail', 'added_at']

class WishlistView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        items = Wishlist.objects.filter(user=request.user)
        return Response(WishlistSerializer(items, many=True).data)

    def post(self, request):
        product_id = request.data.get('product')
        obj, created = Wishlist.objects.get_or_create(user=request.user, product_id=product_id)
        if not created:
            obj.delete()
            return Response({'status': 'removed'})
        return Response({'status': 'added'})

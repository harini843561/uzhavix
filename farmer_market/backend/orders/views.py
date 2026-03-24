from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from django.conf import settings
from .models import Cart, CartItem, Order, OrderItem
from .serializers import CartSerializer, OrderSerializer
from products.models import Product
import json

# Try to import razorpay — install with: pip install razorpay
try:
    import razorpay
    RAZORPAY_AVAILABLE = True
except ImportError:
    RAZORPAY_AVAILABLE = False

class CartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        return Response(CartSerializer(cart).data)

    def post(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        product_id = request.data.get('product')
        quantity = request.data.get('quantity', 1)
        try:
            product = Product.objects.get(id=product_id)
        except Product.DoesNotExist:
            return Response({'error': 'Product not found'}, status=404)
        item, created = CartItem.objects.get_or_create(cart=cart, product=product)
        if not created:
            item.quantity = float(item.quantity) + float(quantity)
        else:
            item.quantity = quantity
        item.save()
        return Response(CartSerializer(cart).data)

    def patch(self, request):
        # Update quantity of a specific cart item
        item_id = request.data.get('item_id')
        quantity = request.data.get('quantity')
        try:
            item = CartItem.objects.get(id=item_id, cart__user=request.user)
            if float(quantity) <= 0:
                item.delete()
            else:
                item.quantity = quantity
                item.save()
        except CartItem.DoesNotExist:
            return Response({'error': 'Item not found'}, status=404)
        cart = Cart.objects.get(user=request.user)
        return Response(CartSerializer(cart).data)

    def delete(self, request):
        item_id = request.data.get('item_id')
        CartItem.objects.filter(id=item_id, cart__user=request.user).delete()
        cart = Cart.objects.get(user=request.user)
        return Response(CartSerializer(cart).data)

class CreateRazorpayOrderView(APIView):
    """Step 1 of payment: Create a Razorpay order and return order_id to frontend"""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        if not RAZORPAY_AVAILABLE:
            return Response({'error': 'Razorpay not installed. Run: pip install razorpay'}, status=500)
        try:
            cart = Cart.objects.get(user=request.user)
            items = cart.items.all()
            if not items:
                return Response({'error': 'Cart is empty'}, status=400)
            total = sum(item.total_price() for item in items)
            # Razorpay amount is in paise (1 rupee = 100 paise)
            amount_paise = int(float(total) * 100)
            client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
            razorpay_order = client.order.create({
                'amount': amount_paise,
                'currency': 'INR',
                'payment_capture': 1
            })
            return Response({
                'razorpay_order_id': razorpay_order['id'],
                'amount': amount_paise,
                'currency': 'INR',
                'key': settings.RAZORPAY_KEY_ID,
            })
        except Exception as e:
            return Response({'error': str(e)}, status=500)

class VerifyPaymentView(APIView):
    """Step 2 of payment: Verify Razorpay signature and create order in DB"""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        if not RAZORPAY_AVAILABLE:
            return Response({'error': 'Razorpay not installed'}, status=500)
        try:
            razorpay_order_id = request.data.get('razorpay_order_id')
            razorpay_payment_id = request.data.get('razorpay_payment_id')
            razorpay_signature = request.data.get('razorpay_signature')
            address = request.data.get('address', '')
            payment_method = request.data.get('payment_method', 'razorpay')

            # Verify signature
            client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
            params = {
                'razorpay_order_id': razorpay_order_id,
                'razorpay_payment_id': razorpay_payment_id,
                'razorpay_signature': razorpay_signature,
            }
            client.utility.verify_payment_signature(params)

            # Payment verified — create order in DB
            cart = Cart.objects.get(user=request.user)
            items = cart.items.all()
            total = sum(item.total_price() for item in items)
            order = Order.objects.create(
                user=request.user,
                address=address,
                total_price=total,
                payment_method=payment_method,
                payment_status='paid',
                razorpay_order_id=razorpay_order_id,
                razorpay_payment_id=razorpay_payment_id,
            )
            for item in items:
                OrderItem.objects.create(
                    order=order, product=item.product,
                    quantity=item.quantity, price=item.product.price_per_kg
                )
            cart.items.all().delete()
            return Response({'success': True, 'order_id': order.id})
        except Exception as e:
            return Response({'error': str(e), 'success': False}, status=400)

class OrderListCreate(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        orders = Order.objects.filter(user=request.user).order_by('-created_at')
        return Response(OrderSerializer(orders, many=True).data)

    def post(self, request):
        # Cash on delivery flow (no Razorpay)
        cart = Cart.objects.get(user=request.user)
        items = cart.items.all()
        if not items:
            return Response({'error': 'Cart is empty'}, status=400)
        total = sum(item.total_price() for item in items)
        order = Order.objects.create(
            user=request.user,
            address=request.data.get('address', ''),
            total_price=total,
            payment_method=request.data.get('payment_method', 'cod'),
            payment_status='pending',
        )
        for item in items:
            OrderItem.objects.create(
                order=order, product=item.product,
                quantity=item.quantity, price=item.product.price_per_kg
            )
        cart.items.all().delete()
        return Response(OrderSerializer(order).data, status=201)

class FarmerOrderList(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        order_items = OrderItem.objects.filter(product__farmer=request.user).select_related('order', 'product')
        orders = {}
        for item in order_items:
            oid = item.order.id
            if oid not in orders:
                orders[oid] = OrderSerializer(item.order).data
        return Response(list(orders.values()))

class UpdateOrderStatus(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        try:
            order = Order.objects.get(id=pk)
            order.status = request.data.get('status', order.status)
            order.save()
            return Response(OrderSerializer(order).data)
        except Order.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)
from django.urls import path
from .views import ProductListCreate, ProductDetail, FarmerProductList, CategoryList, SimilarProductsView

urlpatterns = [
    path('', ProductListCreate.as_view(), name='product-list'),
    path('<int:pk>/', ProductDetail.as_view(), name='product-detail'),
    path('<int:pk>/similar/', SimilarProductsView.as_view(), name='similar-products'),
    path('my/', FarmerProductList.as_view(), name='farmer-products'),
    path('categories/', CategoryList.as_view(), name='category-list'),
]
import React, { useCallback } from "react";
import { motion } from "framer-motion";
import { ShoppingCart, AlertCircle, CheckCircle, Loader, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useSupabase } from "@/contexts/SupabaseContext";
import { checkProductStock } from "@/lib/inventoryManager";
import { getProductUrl } from "@/lib/slugUtils";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";

export const ProductRecommendations = ({
  products = [],
  skinProblem = null,
  routineType = null,
  isLoading = false,
}) => {
  const { addToCart } = useCart();
  const { supabase } = useSupabase();
  const navigate = useNavigate();

  const getRoutineLabel = (routine) => {
    const labels = {
      morning: "🌅 صباحي",
      night: "🌙 ليلي",
      special: "✨ خاص",
    };
    return labels[routine] || routine;
  };

  // Get available stock (use stock directly)
  const getAvailableStock = (product) => {
    return product.stock || 0;
  };

  const isProductInStock = (product) => {
    return product.stock > 0;
  };

  const getStockStatus = (product) => {
    const stock = product.stock || 0;
    if (stock === 0) return "غير متوفر";
    if (stock < 5) return `متوفر: ${stock} فقط`;
    return "متوفر";
  };

  const getStockColor = (product) => {
    const stock = product.stock || 0;
    if (stock === 0) return "text-red-600 bg-red-50 border-red-300";
    if (stock < 5) return "text-yellow-600 bg-yellow-50 border-yellow-300";
    return "text-green-600 bg-green-50 border-green-300";
  };

  const handleAddToCart = useCallback(
    async (product, e) => {
      // Prevent navigation if clicking add to cart button
      if (e) {
        e.stopPropagation();
      }

      // Check current stock before adding
      if (!supabase) {
        toast({
          title: "خطأ",
          description: "لم يتم الاتصال بقاعدة البيانات",
          variant: "destructive",
        });
        return;
      }

      const stockCheck = await checkProductStock(supabase, product.id, 1);
      if (!stockCheck.available) {
        toast({
          title: "غير متوفر",
          description: stockCheck.reason,
          variant: "destructive",
        });
        return;
      }

      addToCart(product, 1);
      toast({
        title: "تمت الإضافة",
        description: `تم إضافة "${product.name}" إلى السلة`,
      });
    },
    [supabase, addToCart]
  );

  const handleViewProduct = useCallback(
    (product, e) => {
      if (e) {
        e.stopPropagation();
      }
      navigate(getProductUrl(product));
    },
    [navigate]
  );

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-20"
      >
        <Loader className="w-12 h-12 text-pink-600 animate-spin mb-4" />
        <p className="text-gray-600 font-medium">جاري تحميل المنتجات...</p>
      </motion.div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-20 bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl"
      >
        <span className="text-6xl mb-4">📦</span>
        <p className="text-lg text-gray-700 font-medium">
          لا توجد منتجات مناسبة
        </p>
        <p className="text-sm text-gray-500 mt-2">
          يرجى اختيار مشكلة بشرة أو نوع روتين مختلف
        </p>
      </motion.div>
    );
  }

  return (
    <div className="w-full">
      {/* Header info */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="recommendation-info-card mb-8"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className="text-sm text-pink-700 font-semibold mb-2 uppercase tracking-wide">المنتجات المقترحة</p>
            <h2 className="recommendation-section-heading text-3xl md:text-4xl font-bold text-gray-900 mb-0">
              {products.length} منتج مناسب لك ✨
            </h2>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            {skinProblem && (
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="px-4 py-2 rounded-full bg-white border-2 border-pink-300 text-sm font-semibold text-pink-700 shadow-sm hover:shadow-md transition-all"
              >
                🎯 {skinProblem}
              </motion.div>
            )}
            {routineType && (
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="px-4 py-2 rounded-full bg-white border-2 border-pink-300 text-sm font-semibold text-pink-700 shadow-sm hover:shadow-md transition-all"
              >
                ⏰ {getRoutineLabel(routineType)}
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Products Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ staggerChildren: 0.05 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      >
        {products.map((product, index) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => handleViewProduct(product)}
            className="group relative rounded-xl overflow-hidden bg-white border border-gray-200 hover:border-pink-300 hover:shadow-xl transition-all duration-300 cursor-pointer"
          >
            {/* Product Image */}
            <div className="relative h-56 overflow-hidden bg-gray-100">
              {product.main_image_url ? (
                <img
                  src={product.main_image_url}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300">
                  <ShoppingCart className="w-12 h-12 text-gray-400" />
                </div>
              )}

              {/* Stock Status Badge */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold shadow-lg border ${getStockColor(product)}`}
              >
                {getStockStatus(product)}
              </motion.div>

              {/* Discount badge */}
              {product.is_discounted && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-3 left-3 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg"
                >
                  خصم
                </motion.div>
              )}

              {/* Overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300" />
            </div>

            {/* Content */}
            <div className="p-4 flex flex-col">
              {/* Product name */}
              <h3 className="font-semibold text-gray-900 text-sm line-clamp-2 mb-1">
                {product.name}
              </h3>

              {/* Arabic Description */}
              {product.short_description && (
                <p className="text-xs text-gray-700 line-clamp-2 mb-2">
                  {product.short_description}
                </p>
              )}

              {/* English Description */}
              {product.short_description_en && (
                <p className="text-xs text-gray-600 line-clamp-2 mb-3">
                  {product.short_description_en}
                </p>
              )}

              {/* Price section */}
              <div className="mt-auto mb-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-lg text-pink-600">
                    {typeof product.price === 'number' && product.price > 1000
                      ? `${(product.discounted_price || product.price).toLocaleString('ar-SA')} د.ع`
                      : `${(product.discounted_price || product.price).toLocaleString('ar-SA')} د.ع`}
                  </span>
                  {product.is_discounted && product.price !== product.discounted_price && (
                    <span className="text-xs text-gray-500 line-through">
                      {typeof product.price === 'number' && product.price > 1000
                        ? `${product.price.toLocaleString('ar-SA')} د.ع`
                        : `${product.price.toLocaleString('ar-SA')} د.ع`}
                    </span>
                  )}
                </div>
              </div>

              {/* Buttons section */}
              <div className="flex gap-2 mt-auto">
                {/* Add to cart button */}
                <motion.button
                  whileHover={isProductInStock(product) ? { y: -2 } : {}}
                  whileTap={isProductInStock(product) ? { y: 0 } : {}}
                  onClick={(e) => handleAddToCart(product, e)}
                  disabled={!isProductInStock(product)}
                  className="flex-1 add-to-cart-button text-white text-sm font-bold py-2 px-2 shadow-lg hover:shadow-lg transition-all relative overflow-visible"
                  title="أضف إلى السلة"
                >
                  <div className="flex items-center justify-center gap-2">
                    <ShoppingCart size={16} strokeWidth={2} />
                    <span>أضف</span>
                  </div>
                </motion.button>

                {/* View button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={(e) => handleViewProduct(product, e)}
                  className="flex-1 border-pink-500 text-pink-500 hover:bg-pink-50 text-sm font-bold py-2 px-2 inline-flex items-center justify-center gap-1 rounded border transition-all"
                >
                  <Eye size={16} strokeWidth={2} />
                  عرض
                </motion.button>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

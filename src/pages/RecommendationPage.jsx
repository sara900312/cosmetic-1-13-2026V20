import React, { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, RotateCcw } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ToolCategorySelector } from "@/components/recommendations/ToolCategorySelector";
import { SkinProblemsGrid } from "@/components/recommendations/SkinProblemsGrid";
import { RoutineTypeSelector } from "@/components/recommendations/RoutineTypeSelector";
import { ProductRecommendations } from "@/components/recommendations/ProductRecommendations";
import { useToolCategories } from "@/hooks/useToolCategories";
import { useSkinProblems } from "@/hooks/useSkinProblems";
import { useRoutineTypes } from "@/hooks/useRoutineTypes";
import { useRecommendedProducts } from "@/hooks/useRecommendedProducts";
import { Button } from "@/components/ui/button";

const STEPS = {
  TOOL_CATEGORY: 0,
  SKIN_PROBLEMS: 1,
  ROUTINE_TYPE: 2,
  PRODUCTS: 3,
};

const RecommendationPage = () => {
  const [currentStep, setCurrentStep] = useState(STEPS.TOOL_CATEGORY);
  const [selectedToolCategory, setSelectedToolCategory] = useState(null);
  const [selectedProblems, setSelectedProblems] = useState([]);
  const [selectedRoutine, setSelectedRoutine] = useState(null);

  // Fetch data
  const { data: toolCategories = [], isLoading: loadingCategories } = useToolCategories();
  const { data: skinProblems = [], isLoading: loadingProblems } = useSkinProblems(
    selectedToolCategory
  );
  const { data: routineTypes = [], isLoading: loadingRoutines } = useRoutineTypes(
    selectedProblems?.[0]
  );
  const { data: products = [], isLoading: loadingProducts } = useRecommendedProducts(
    selectedProblems?.[0],
    selectedRoutine
  );

  // Get selected problem data for display
  const selectedProblemData = useMemo(() => {
    if (!selectedProblems || selectedProblems.length === 0) return null;
    return skinProblems.find((p) => p.id === selectedProblems[0]);
  }, [selectedProblems, skinProblems]);

  // Handlers
  const handleToolCategorySelect = useCallback((toolCategory) => {
    setSelectedToolCategory(toolCategory);
    setSelectedProblems([]);
    setSelectedRoutine(null);
    setCurrentStep(STEPS.SKIN_PROBLEMS);
  }, []);

  const handleProblemSelect = useCallback((problemIds) => {
    setSelectedProblems(problemIds);
    if (problemIds && problemIds.length > 0) {
      setSelectedRoutine(null); // Reset routine when changing problem
      setCurrentStep(STEPS.ROUTINE_TYPE);
    }
  }, []);

  const handleRoutineSelect = useCallback((routine) => {
    setSelectedRoutine(routine);
    setCurrentStep(STEPS.PRODUCTS);
  }, []);

  const handleReset = useCallback(() => {
    setCurrentStep(STEPS.TOOL_CATEGORY);
    setSelectedToolCategory(null);
    setSelectedProblems([]);
    setSelectedRoutine(null);
  }, []);

  const handleBack = useCallback(() => {
    if (currentStep === STEPS.SKIN_PROBLEMS) {
      setCurrentStep(STEPS.TOOL_CATEGORY);
      setSelectedToolCategory(null);
      setSelectedProblems([]);
      setSelectedRoutine(null);
    } else if (currentStep === STEPS.ROUTINE_TYPE) {
      setCurrentStep(STEPS.SKIN_PROBLEMS);
      setSelectedRoutine(null);
    } else if (currentStep === STEPS.PRODUCTS) {
      setCurrentStep(STEPS.ROUTINE_TYPE);
      setSelectedRoutine(null);
    }
  }, [currentStep]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50 recommendation-page-container">
      <Header />

      <AnimatePresence mode="wait">
        {currentStep === STEPS.TOOL_CATEGORY ? (
          <motion.div
            key="tool-category"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-[calc(100vh-80px)] py-12 px-4 md:px-8 lg:px-6"
          >
            <div className="max-w-7xl mx-auto">
              {/* Hero Section */}
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-center mb-20"
              >
                <h1
                  className="recommendation-hero-title mb-4"
                  style={{
                    fontSize: "51px",
                    letterSpacing: "13.7px",
                    lineHeight: "1.5",
                    textAlign: "center",
                    paddingLeft: "42px",
                  }}
                >
                  ✨ أداة التوصيات الذكية الخاصة بك
                </h1>
                <p className="recommendation-hero-subtitle mx-auto">
                  اختاري نوع العناية التي تبحثين عنها وسنساعدك في العثور على أفضل المنتجات المناسبة لاحتياجاتك الخاصة
                </p>
              </motion.div>

              {/* Step indicator */}
              <div className="recommendation-step-indicator mb-16">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  className="recommendation-step-bar w-12"
                />
                <span className="recommendation-step-text">
                  الخطوة 1: اختيار نوع العناية
                </span>
              </div>

              {/* Tool Category Selector */}
              <ToolCategorySelector
                categories={toolCategories}
                onSelect={handleToolCategorySelect}
                isLoading={loadingCategories}
              />
            </div>
          </motion.div>
        ) : currentStep === STEPS.SKIN_PROBLEMS ? (
          <motion.div
            key="skin-problems"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-[calc(100vh-80px)] py-12 px-4 md:px-8 lg:px-6"
          >
            <div className="max-w-7xl mx-auto">
              {/* Back Button */}
              <motion.button
                onClick={handleBack}
                whileHover={{ x: -4 }}
                className="mb-8 text-pink-600 hover:text-pink-700 font-semibold flex items-center gap-2 transition-colors"
              >
                <ChevronRight className="h-5 w-5 rotate-180" />
                العودة للخطوة السابقة
              </motion.button>

              {/* Hero Section */}
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-center mb-20"
              >
                <h1 className="recommendation-hero-title mb-4">
                  {selectedToolCategory === "العناية بالبشرة" ? "🌸" : "💇"} اختاري مشكلتك
                </h1>
                <p className="recommendation-hero-subtitle mx-auto">
                  {selectedToolCategory === "العناية بالبشرة"
                    ? "حددي مشكلة بشرتك الرئيسية وسنقدم لك أفضل المنتجات والروتينات المتخصصة للعناية بها بطريقة احترافية"
                    : "اختاري مشكلة شعرك وسنوفر لك حلول متكاملة تتضمن منتجات وروتينات عناية فعالة لتقوية وتنعيم شعرك"}
                </p>
              </motion.div>

              {/* Step indicator */}
              <div className="recommendation-step-indicator mb-16">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  className="recommendation-step-bar w-12"
                />
                <span className="recommendation-step-text">
                  الخطوة 2: تحديد المشكلة
                </span>
              </div>

              {/* Skin Problems Grid */}
              <SkinProblemsGrid
                problems={skinProblems}
                selectedProblems={selectedProblems}
                onSelect={handleProblemSelect}
                isLoading={loadingProblems}
                allowMultiSelect={false}
              />
            </div>
          </motion.div>
        ) : currentStep === STEPS.ROUTINE_TYPE ? (
          <motion.div
            key="routine-type"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="min-h-[calc(100vh-80px)] py-12 px-4 md:px-8 lg:px-6"
          >
            <div className="max-w-6xl mx-auto">
              {/* Back Button */}
              <motion.button
                onClick={handleBack}
                whileHover={{ x: -4 }}
                className="mb-8 text-pink-600 hover:text-pink-700 font-semibold flex items-center gap-2 transition-colors"
              >
                <ChevronRight className="h-5 w-5 rotate-180" />
                العودة للخطوة السابقة
              </motion.button>

              {/* Selected Problem Info */}
              <motion.div
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="recommendation-info-card mb-12"
              >
                <div className="flex flex-col md:flex-row md:items-start md:gap-6">
                  {selectedProblemData?.emoji && (
                    <span className="text-5xl md:text-6xl mb-4 md:mb-0 flex-shrink-0">
                      {selectedProblemData.emoji}
                    </span>
                  )}
                  <div className="flex-1">
                    <h2 className="recommendation-info-card-title text-2xl md:text-3xl mb-3">
                      {selectedProblemData?.name_ar || selectedProblemData?.name_en}
                    </h2>
                    {selectedProblemData?.description && (
                      <p className="recommendation-routine-content">
                        {selectedProblemData.description}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* Step indicator */}
              <div className="recommendation-step-indicator mb-16">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  className="recommendation-step-bar w-12"
                />
                <span className="recommendation-step-text">
                  الخطوة 3: اختيار نوع الروتين
                </span>
              </div>

              {/* Routine Type Selector */}
              <RoutineTypeSelector
                routines={routineTypes}
                selected={selectedRoutine}
                onSelect={handleRoutineSelect}
                isLoading={loadingRoutines}
                selectedProblem={selectedProblemData}
              />

              {/* Routine Information Section */}
              {routineTypes.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="recommendation-routine-section"
                >
                  <h3 className="recommendation-routine-title text-2xl mb-6">
                    ℹ️ معلومات عن أنواع الروتينات
                  </h3>

                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Morning Routine */}
                    <div>
                      <h4 className="recommendation-routine-subtitle text-lg">
                        🌅 الروتين الصباحي
                      </h4>
                      <p className="recommendation-routine-content">
                        روتين صباحي منعش يبدأ يومك بطريقة صحيحة. يتضمن تنظيفاً لطيفاً وحماية يومية من الشمس والعوامل الخارجية.
                      </p>
                      <ul className="recommendation-routine-list">
                        <li className="recommendation-routine-list-item">
                          <span className="recommendation-routine-list-icon">✓</span>
                          <span className="recommendation-routine-list-text">تنظيف لطيف يومي</span>
                        </li>
                        <li className="recommendation-routine-list-item">
                          <span className="recommendation-routine-list-icon">✓</span>
                          <span className="recommendation-routine-list-text">تونر أو مرطب خفيف</span>
                        </li>
                        <li className="recommendation-routine-list-item">
                          <span className="recommendation-routine-list-icon">✓</span>
                          <span className="recommendation-routine-list-text">كريم حماية من الشمس</span>
                        </li>
                        <li className="recommendation-routine-list-item">
                          <span className="recommendation-routine-list-icon">✓</span>
                          <span className="recommendation-routine-list-text">مرطب خفيف أو جل</span>
                        </li>
                      </ul>
                    </div>

                    {/* Night Routine */}
                    <div>
                      <h4 className="recommendation-routine-subtitle text-lg">
                        🌙 الروتين الليلي
                      </h4>
                      <p className="recommendation-routine-content">
                        روتين عميق وفعال للعناية الليلية. يركز على التغذية العميقة والإصلاح أثناء النوم للحصول على بشرة منتعشة صباحاً.
                      </p>
                      <ul className="recommendation-routine-list">
                        <li className="recommendation-routine-list-item">
                          <span className="recommendation-routine-list-icon">✓</span>
                          <span className="recommendation-routine-list-text">مزيل مكياج أو زيت منظف</span>
                        </li>
                        <li className="recommendation-routine-list-item">
                          <span className="recommendation-routine-list-icon">✓</span>
                          <span className="recommendation-routine-list-text">غسول ليلي معمق</span>
                        </li>
                        <li className="recommendation-routine-list-item">
                          <span className="recommendation-routine-list-icon">✓</span>
                          <span className="recommendation-routine-list-text">سيرم أو مصل علاجي</span>
                        </li>
                        <li className="recommendation-routine-list-item">
                          <span className="recommendation-routine-list-icon">✓</span>
                          <span className="recommendation-routine-list-text">كريم ليلي غني ومرطب</span>
                        </li>
                      </ul>
                    </div>

                    {/* Special Care Routine */}
                    <div className="md:col-span-2">
                      <h4 className="recommendation-routine-subtitle text-lg">
                        ✨ الروتين الخاص والعلاجات المكثفة
                      </h4>
                      <p className="recommendation-routine-content">
                        علاجات متقدمة وقوية للحالات الخاصة. تستخدم 1-2 مرات أسبوعياً لتعزيز فعالية الروتين اليومي ومعالجة المشاكل المحددة.
                      </p>
                      <ul className="recommendation-routine-list">
                        <li className="recommendation-routine-list-item">
                          <span className="recommendation-routine-list-icon">✓</span>
                          <span className="recommendation-routine-list-text">أقنعة معالجة متخصصة</span>
                        </li>
                        <li className="recommendation-routine-list-item">
                          <span className="recommendation-routine-list-icon">✓</span>
                          <span className="recommendation-routine-list-text">مقشرات كيميائية أو فيزيائية</span>
                        </li>
                        <li className="recommendation-routine-list-item">
                          <span className="recommendation-routine-list-icon">✓</span>
                          <span className="recommendation-routine-list-text">علاجات موضعية مركزة</span>
                        </li>
                        <li className="recommendation-routine-list-item">
                          <span className="recommendation-routine-list-icon">✓</span>
                          <span className="recommendation-routine-list-text">منتجات إصلاح مكثفة</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Tips Section */}
                  <div className="mt-8 p-6 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border border-yellow-200">
                    <h4 className="font-bold text-yellow-900 mb-4">💡 نصائح ذهبية للعناية:</h4>
                    <ul className="space-y-2 text-yellow-800 text-sm">
                      <li>• الاستمرارية هي المفتاح: استخدمي المنتجات بانتظام لمدة 6-8 أسابيع لرؤية نتائج واضحة</li>
                      <li>• اختبري قبل الاستخدام: ابدئي بكمية صغيرة على منطقة صغيرة أولاً</li>
                      <li>• الترطيب ضروري: شربي الماء بكثرة وحافظي على ترطيب البشرة من الداخل والخارج</li>
                      <li>• الحماية من الشمس: استخدمي واقي شمس يومياً حتى في الأيام الغائمة</li>
                      <li>• العادات الصحية: نومك المنتظم والغذاء الصحي يعكسان على بشرتك بشكل مباشر</li>
                    </ul>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="products"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="min-h-[calc(100vh-80px)] py-12 px-4 md:px-8 lg:px-6"
          >
            <div className="max-w-7xl mx-auto">
              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <motion.button
                  onClick={handleBack}
                  whileHover={{ x: -4 }}
                  className="text-pink-600 hover:text-pink-700 font-semibold flex items-center gap-2 transition-colors"
                >
                  <ChevronRight className="h-5 w-5 rotate-180" />
                  العودة للخطوة السابقة
                </motion.button>
                <Button
                  onClick={handleReset}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  ابدأ من جديد
                </Button>
              </div>

              {/* Selection Summary */}
              <motion.div
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="mb-12"
              >
                <div className="recommendation-info-card">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                    <div className="flex items-start gap-4">
                      {selectedProblemData?.emoji && (
                        <span className="text-4xl md:text-5xl flex-shrink-0">
                          {selectedProblemData.emoji}
                        </span>
                      )}
                      <div>
                        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                          {selectedProblemData?.name_ar || selectedProblemData?.name_en}
                        </h2>
                        <p className="text-pink-700 font-semibold text-sm md:text-base">
                          روتين {selectedRoutine === "morning" ? "🌅 صباحي" : selectedRoutine === "night" ? "🌙 ليلي" : "✨ خاص"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right md:text-center">
                      <p className="text-gray-700 font-medium text-sm md:text-base mb-1">
                        المنتجات المناسبة:
                      </p>
                      <p className="recommendation-products-count">
                        {products.length}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Tips for Using Products */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="recommendation-benefit-box mb-8"
              >
                <h3 className="font-bold text-pink-700 mb-3">📌 نصيحة مهمة:</h3>
                <p className="recommendation-routine-content">
                  اختاري المنتجات التي تناسب احتياجات بشرتك أو شعرك. يفضل اختيار منتجات من نفس العلامة التجارية لضمان توافقية أفضل بين المكونات.
                  ابدئي باستخدام منتج واحد في كل مرة وراقبي استجابة بشرتك قبل إضافة منتجات أخرى.
                </p>
              </motion.div>

              {/* Products Grid */}
              <ProductRecommendations
                products={products}
                skinProblem={selectedProblemData?.name_ar}
                routineType={selectedRoutine}
                isLoading={loadingProducts}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
};

export default RecommendationPage;

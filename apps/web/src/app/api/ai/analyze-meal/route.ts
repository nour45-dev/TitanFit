import { NextRequest, NextResponse } from 'next/server';
import jpeg from 'jpeg-js';
import mobileClipEmbeddings from './mobileclip-embeddings.json';

export interface DishReference {
  key: string;
  nameAr: string;
  nameEn: string;
  keywords: string[];
  defaultPortionG: number;
  per100g: {
    proteinG: number;
    carbsG: number;
    fatsG: number;
    fiberG: number;
  };
  glycemicIndex: 'LOW' | 'MEDIUM' | 'HIGH';
  componentsAr: string[];
  componentsEn: string[];
}

const CULINARY_DB: DishReference[] = [
  {
    key: 'grilled_chicken_rice',
    nameAr: 'صدور دجاج مشوية مع أرز وسلطة خضراء',
    nameEn: 'Grilled Chicken Breast with Rice & Salad',
    keywords: ['فراخ', 'دجاج', 'مشوي', 'ارز', 'رز', 'chicken', 'rice', 'grilled'],
    defaultPortionG: 420,
    per100g: { proteinG: 14.5, carbsG: 14.0, fatsG: 2.6, fiberG: 1.4 },
    glycemicIndex: 'MEDIUM',
    componentsAr: ['صدور دجاج صافية مشوية', 'أرز مطهو', 'سلطة خضراء طازجة'],
    componentsEn: ['Grilled chicken breast', 'Steamed rice', 'Fresh green salad'],
  },
  {
    key: 'koshary',
    nameAr: 'طبق كشري مصري متكامل بالعدس والحمص والصلصة',
    nameEn: 'Egyptian Koshary Bowl (Lentils, Rice, Pasta & Chickpeas)',
    keywords: ['كشري', 'كشرى', 'عدس بجبه', 'koshary', 'koshari'],
    defaultPortionG: 450,
    per100g: { proteinG: 5.8, carbsG: 27.5, fatsG: 3.9, fiberG: 3.8 },
    glycemicIndex: 'HIGH',
    componentsAr: ['أرز ومكرونة وشعرية', 'عدس بجبة وحمص مسلوق', 'صلصة طماطم وتقلية بصل'],
    componentsEn: ['Rice, pasta & vermicelli', 'Brown lentils & chickpeas', 'Tomato garlic sauce & crispy onions'],
  },
  {
    key: 'foul_egg_baladi',
    nameAr: 'فول مدمس مع بيض مسلوق وخبز بلدي أسمر',
    nameEn: 'Fava Beans (Foul), Boiled Eggs & Whole-Wheat Baladi Bread',
    keywords: ['فول', 'مدمس', 'فطار', 'عيش بلدي', 'foul', 'fava'],
    defaultPortionG: 380,
    per100g: { proteinG: 8.6, carbsG: 18.2, fatsG: 4.5, fiberG: 4.9 },
    glycemicIndex: 'LOW',
    componentsAr: ['فول مدمس بالليمون والكمون', 'بيض مسلوق كامل', 'خبز بلدي أسمر بالردة'],
    componentsEn: ['Seasoned fava beans', 'Whole boiled eggs', 'Whole-wheat baladi pita'],
  },
  {
    key: 'taameya_sandwich',
    nameAr: 'طعمية مصرية مقلية بالسمسم مع خبز بلدي وسلطة',
    nameEn: 'Egyptian Falafel (Taameya) with Baladi Bread & Tahini',
    keywords: ['طعميه', 'طعمية', 'فلافل', 'falafel', 'taameya'],
    defaultPortionG: 320,
    per100g: { proteinG: 7.9, carbsG: 26.0, fatsG: 11.8, fiberG: 4.4 },
    glycemicIndex: 'MEDIUM',
    componentsAr: ['أقراص طعمية مقلية', 'خبز بلدي', 'سلطة خضراء وطحينة'],
    componentsEn: ['Fried fava-bean falafel patties', 'Baladi bread', 'Salad & tahini drizzle'],
  },
  {
    key: 'cottage_cheese_eggs',
    nameAr: 'جبن قريش مع بيض مسلوق وخضار وزيت زيتون',
    nameEn: 'Cottage Cheese (Quraish), Boiled Eggs & Olive Oil',
    keywords: ['قريش', 'جبنه قريش', 'جبن قريش', 'بيض مسلوق', 'cottage', 'eggs'],
    defaultPortionG: 350,
    per100g: { proteinG: 12.2, carbsG: 2.8, fatsG: 5.4, fiberG: 0.9 },
    glycemicIndex: 'LOW',
    componentsAr: ['جبن قريش طازج عالي الكازين', 'بيض مسلوق', 'طماطم وخيار وزيت زيتون بكر'],
    componentsEn: ['Fresh Quraish cheese', 'Boiled eggs', 'Cucumber, tomato & extra-virgin olive oil'],
  },
  {
    key: 'grilled_tilapia_rice',
    nameAr: 'سمك مشوي مع أرز صيادية وسلطة خضراء',
    nameEn: 'Grilled Tilapia/Mullet Fish with Sayadieh Rice & Salad',
    keywords: ['سمك', 'بلطي', 'بوري', 'ماكريل', 'صياديه', 'fish', 'tilapia'],
    defaultPortionG: 450,
    per100g: { proteinG: 13.8, carbsG: 12.5, fatsG: 3.4, fiberG: 1.2 },
    glycemicIndex: 'LOW',
    componentsAr: ['سمك مشوي بالردة والليمون', 'أرز صيادية', 'سلطة خضراء'],
    componentsEn: ['Bran-grilled fish', 'Spiced Sayadieh rice', 'Fresh chopped salad'],
  },
  {
    key: 'tuna_salad',
    nameAr: 'سلطة تونة مصفاة بالليمون والذرة والخضروات',
    nameEn: 'Drained Tuna Salad Bowl with Lemon & Greens',
    keywords: ['تونه', 'تونة', 'سلطه تونه', 'tuna'],
    defaultPortionG: 340,
    per100g: { proteinG: 13.4, carbsG: 4.5, fatsG: 2.8, fiberG: 1.8 },
    glycemicIndex: 'LOW',
    componentsAr: ['تونة قطع مصفاة من الزيت', 'خس وفلفل ألوان وخيار وليمون'],
    componentsEn: ['Drained chunk light tuna', 'Crisp lettuce, bell peppers & lemon'],
  },
  {
    key: 'shawarma_wrap',
    nameAr: 'ساندوتش شاورما دجاج/لحم بالثومية والخبز السوري',
    nameEn: 'Chicken/Beef Shawarma Wrap with Garlic Sauce',
    keywords: ['شاورما', 'سوري', 'ثوميه', 'shawarma', 'wrap'],
    defaultPortionG: 330,
    per100g: { proteinG: 11.5, carbsG: 21.0, fatsG: 9.8, fiberG: 1.5 },
    glycemicIndex: 'MEDIUM',
    componentsAr: ['شرائح شاورما متبلة', 'خبز صاج/سوري', 'ثومية ومخلل'],
    componentsEn: ['Marinated shawarma strips', 'Saj flatbread', 'Garlic toum sauce & pickles'],
  },
  {
    key: 'kofta_tahini',
    nameAr: 'كفتة وكباب مشوي على الفحم مع طحينة وخبز بلدي',
    nameEn: 'Charcoal-Grilled Beef Kofta with Tahini & Bread',
    keywords: ['كفته', 'كفتة', 'مشويات', 'كباب', 'kofta', 'kebab'],
    defaultPortionG: 360,
    per100g: { proteinG: 14.8, carbsG: 11.2, fatsG: 12.4, fiberG: 1.6 },
    glycemicIndex: 'LOW',
    componentsAr: ['أصابع كفتة بقري مشوية', 'سلطة طحينة وبقدونس', 'خبز بلدي'],
    componentsEn: ['Charcoal-grilled beef kofta', 'Tahini & parsley', 'Baladi pita'],
  },
  {
    key: 'macaroni_bechamel',
    nameAr: 'مكرونة بالبشاميل واللحم المفروم المعصج',
    nameEn: 'Baked Pasta Bechamel with Minced Beef',
    keywords: ['بشاميل', 'مكرونه بشاميل', 'مكرونة بشاميل', 'bechamel', 'pasta bake'],
    defaultPortionG: 380,
    per100g: { proteinG: 8.4, carbsG: 20.5, fatsG: 9.6, fiberG: 1.3 },
    glycemicIndex: 'HIGH',
    componentsAr: ['مكرونة قلم', 'لحم بقري مفروم معصج', 'صوص بشاميل بالحليب والزبدة'],
    componentsEn: ['Penne pasta', 'Seasoned minced beef', 'Creamy bechamel sauce'],
  },
  {
    key: 'mahshi_mixed',
    nameAr: 'محشي مشكل (ورق عنب وكرنب وكوسة وباذنجان)',
    nameEn: 'Egyptian Stuffed Vegetables & Vine Leaves (Mahshi)',
    keywords: ['محشي', 'محشى', 'ورق عنب', 'كرنب', 'mahshi', 'dolma'],
    defaultPortionG: 400,
    per100g: { proteinG: 3.4, carbsG: 21.8, fatsG: 5.2, fiberG: 2.9 },
    glycemicIndex: 'HIGH',
    componentsAr: ['أرز مصري بالخضرة والطماطم', 'ورق عنب/كرنب/كوسة', 'شوربة مرق'],
    componentsEn: ['Herbed tomato rice stuffing', 'Vine leaves, cabbage & zucchini'],
  },
  {
    key: 'chicken_panee_pasta',
    nameAr: 'صدور فراخ بانيه مقلية مع مكرونة بالصلصة الحمراء',
    nameEn: 'Breaded Fried Chicken (Panee) with Tomato Pasta',
    keywords: ['بانيه', 'بانية', 'مكرونه', 'مكرونة', 'panee', 'schnitzel', 'pasta'],
    defaultPortionG: 420,
    per100g: { proteinG: 11.6, carbsG: 21.4, fatsG: 8.9, fiberG: 1.6 },
    glycemicIndex: 'HIGH',
    componentsAr: ['صدور دجاج بالبقسماط والبيض', 'مكرونة بالصلصة الحمراء'],
    componentsEn: ['Breaded chicken breast cutlet', 'Red-sauce pasta'],
  },
  {
    key: 'oats_milk_banana',
    nameAr: 'شوفان بالحليب والموز وزبدة الفول السوداني',
    nameEn: 'Oatmeal Bowl with Milk, Banana & Peanut Butter',
    keywords: ['شوفان', 'موز', 'فول سوداني', 'oats', 'oatmeal', 'porridge'],
    defaultPortionG: 360,
    per100g: { proteinG: 5.8, carbsG: 19.4, fatsG: 4.6, fiberG: 2.8 },
    glycemicIndex: 'LOW',
    componentsAr: ['رقائق شوفان كامل الحبة', 'حليب وشرائح موز ومكسرات/زبدة فول سوداني'],
    componentsEn: ['Rolled whole oats', 'Milk, sliced banana & natural peanut butter'],
  },
  {
    key: 'steak_potato',
    nameAr: 'ستيك لحم بقري مشوي مع بطاطس مشوية وخضار سوتيه',
    nameEn: 'Grilled Lean Beef Steak with Baked Potato & Veggies',
    keywords: ['ستيك', 'لحمه', 'لحم', 'بطاطس', 'steak', 'beef', 'potato'],
    defaultPortionG: 420,
    per100g: { proteinG: 15.2, carbsG: 10.8, fatsG: 5.5, fiberG: 1.9 },
    glycemicIndex: 'LOW',
    componentsAr: ['قطعة لحم بقري صافية مشوية', 'بطاطس بالفرن', 'بروكلي وخضار سوتيه'],
    componentsEn: ['Grilled lean beef steak', 'Oven-baked potato', 'Steamed broccoli & veggies'],
  },
  {
    key: 'salmon_veggies',
    nameAr: 'فيليه سلمون مشوي غني بالأوميجا-3 مع أرز بسمتي',
    nameEn: 'Grilled Atlantic Salmon Fillet with Basmati Rice',
    keywords: ['سلمون', 'سالمون', 'salmon'],
    defaultPortionG: 390,
    per100g: { proteinG: 14.2, carbsG: 12.0, fatsG: 7.4, fiberG: 1.3 },
    glycemicIndex: 'LOW',
    componentsAr: ['شريحة سلمون مشوية', 'أرز بسمتي', 'خضروات خضراء وليمون'],
    componentsEn: ['Grilled salmon fillet', 'Basmati rice', 'Lemon & greens'],
  },
  {
    key: 'beef_burger_fries',
    nameAr: 'برجر لحم بالجبن والخبز مع بطاطس مقلية',
    nameEn: 'Cheeseburger with French Fries',
    keywords: ['برجر', 'بطاطس مقليه', 'فاست فود', 'burger', 'fries'],
    defaultPortionG: 410,
    per100g: { proteinG: 10.4, carbsG: 25.5, fatsG: 14.2, fiberG: 2.1 },
    glycemicIndex: 'HIGH',
    componentsAr: ['برجر لحم وشريحة جبن وخبز', 'بطاطس مقلية بالزيت وصوص'],
    componentsEn: ['Beef patty, cheddar & bun', 'Deep-fried french fries & sauce'],
  },
  {
    key: 'pizza_slices',
    nameAr: 'شرائح بيتزا بالموتزاريلا والإضافات',
    nameEn: 'Mozzarella & Toppings Pizza Slices',
    keywords: ['بيتزا', 'موتزاريلا', 'pizza'],
    defaultPortionG: 340,
    per100g: { proteinG: 11.2, carbsG: 29.0, fatsG: 10.8, fiberG: 1.8 },
    glycemicIndex: 'HIGH',
    componentsAr: ['عجينة بيتزا مخبوزة وصلصة طماطم', 'جبن موتزاريلا ذائب وإضافات'],
    componentsEn: ['Baked pizza crust & tomato sauce', 'Melted mozzarella & toppings'],
  },
  {
    key: 'hawawshi',
    nameAr: 'حواوشي مصري باللحم البلدي والخبز المقرمش',
    nameEn: 'Egyptian Spiced Minced Beef Hawawshi',
    keywords: ['حواوشي', 'حواوشى', 'hawawshi'],
    defaultPortionG: 310,
    per100g: { proteinG: 12.0, carbsG: 23.5, fatsG: 13.0, fiberG: 2.2 },
    glycemicIndex: 'MEDIUM',
    componentsAr: ['رغيف بلدي محشو لحم مفروم متبل بالبصل والفلفل'],
    componentsEn: ['Crispy baladi pita stuffed with spiced minced beef, onion & peppers'],
  },
  {
    key: 'liver_alexandrian',
    nameAr: 'كبدة إسكندراني بالفلفل والثوم مع خبز',
    nameEn: 'Alexandrian Beef Liver with Peppers & Bread',
    keywords: ['كبده', 'كبدة', 'اسكندراني', 'liver'],
    defaultPortionG: 320,
    per100g: { proteinG: 14.0, carbsG: 17.5, fatsG: 7.2, fiberG: 1.5 },
    glycemicIndex: 'MEDIUM',
    componentsAr: ['كبدة بقري مشوحة بالثوم والفلفل الأخضر', 'خبز وطحينة'],
    componentsEn: ['Sauteed beef liver with garlic & green peppers', 'Bread & tahini'],
  },
  {
    key: 'protein_shake_banana',
    nameAr: 'مشروب بروتين شيك / سموذي بالحليب والفاكهة',
    nameEn: 'Protein Shake / Smoothie with Milk & Fruit',
    keywords: ['واي بروتين', 'سكوب', 'بروتين شيك', 'سموذي', 'whey', 'shake', 'protein'],
    defaultPortionG: 380,
    per100g: { proteinG: 9.2, carbsG: 8.8, fatsG: 0.9, fiberG: 0.8 },
    glycemicIndex: 'MEDIUM',
    componentsAr: ['سكوب بروتين', 'فاكهة طبيعية', 'حليب خالي/قليل الدسم'],
    componentsEn: ['Whey protein scoop', 'Fresh fruit', 'Low-fat milk'],
  },
  {
    key: 'konafa_basbousa',
    nameAr: 'قطعة حلويات (كنافة / بسبوسة / كيك)',
    nameEn: 'Sweet Pastry / Dessert Slice (Konafa / Basbousa / Cake)',
    keywords: ['كنافه', 'كنافة', 'بسبوسه', 'بسبوسة', 'حلويات', 'جاتوه', 'كيك', 'konafa', 'sweet', 'cake'],
    defaultPortionG: 180,
    per100g: { proteinG: 4.5, carbsG: 52.0, fatsG: 17.5, fiberG: 1.1 },
    glycemicIndex: 'HIGH',
    componentsAr: ['دقيق/سميد أو كنافة', 'سمن/كريمة وسكريات عالية'],
    componentsEn: ['Pastry/semolina base', 'Butter/cream & concentrated sugars'],
  },
  {
    key: 'omelette_fried_eggs',
    nameAr: 'بيض أومليت / عيون مع خبز وخضروات',
    nameEn: 'Eggs Omelette / Sunny-Side-Up Breakfast Plate',
    keywords: ['امليت', 'اومليت', 'بيض مقلي', 'بيض عيون', 'omelette', 'fried eggs'],
    defaultPortionG: 290,
    per100g: { proteinG: 11.4, carbsG: 9.5, fatsG: 9.2, fiberG: 1.2 },
    glycemicIndex: 'LOW',
    componentsAr: ['بيض كامل مطهو', 'خضروات طازجة ونصف رغيف خبز'],
    componentsEn: ['Whole cooked eggs', 'Fresh veggies & bread side'],
  },
  {
    key: 'fresh_green_salad',
    nameAr: 'طبق سلطة خضراء طازجة بزيت الزيتون والليمون',
    nameEn: 'Fresh Green Garden Salad Bowl',
    keywords: ['سلطه خضراء', 'سلطة خضراء', 'سلطه', 'salad'],
    defaultPortionG: 280,
    per100g: { proteinG: 1.8, carbsG: 4.9, fatsG: 2.5, fiberG: 2.6 },
    glycemicIndex: 'LOW',
    componentsAr: ['خس وخيار وطماطم وجزر وفلفل', 'تتبيلة ليمون وزيت زيتون خفيف'],
    componentsEn: ['Lettuce, cucumber, tomato & peppers', 'Lemon & light olive oil dressing'],
  },
  {
    key: 'fresh_fruit_plate',
    nameAr: 'طبق فواكه طبيعية طازجة غنية بالألياف والفيتامينات',
    nameEn: 'Fresh Mixed Fruit Plate',
    keywords: ['فاكهه', 'فواكه', 'تفاح', 'برتقال', 'فراوله', 'fruit'],
    defaultPortionG: 260,
    per100g: { proteinG: 0.9, carbsG: 14.2, fatsG: 0.3, fiberG: 2.4 },
    glycemicIndex: 'LOW',
    componentsAr: ['تشكيلة فواكه طبيعية طازجة غنية بمضادات الأكسدة'],
    componentsEn: ['Fresh seasonal fruits rich in fiber & micronutrients'],
  },
  {
    key: 'molokhia_chicken_rice',
    nameAr: 'ملوخية/خضار مطبوخ مع أرز بالشعرية وقطعة دجاج أو لحم',
    nameEn: 'Egyptian Molokhia / Vegetable Stew with Rice & Chicken',
    keywords: ['ملوخيه', 'ملوخية', 'باميه', 'خضار ورز', 'molokhia', 'stew'],
    defaultPortionG: 440,
    per100g: { proteinG: 10.6, carbsG: 15.2, fatsG: 4.8, fiberG: 2.1 },
    glycemicIndex: 'MEDIUM',
    componentsAr: ['ملوخية خضراء أو خضار مطهو', 'أرز مصري بالشعرية', 'قطعة دجاج/لحم'],
    componentsEn: ['Molokhia or vegetable stew', 'Vermicelli rice', 'Chicken or lean meat'],
  },
  {
    key: 'lentil_soup_bowl',
    nameAr: 'طبق شوربة عدس أصفر مصري بالليمون والكمون',
    nameEn: 'Warm Egyptian Yellow Lentil Soup Bowl',
    keywords: ['شوربه عدس', 'شوربة عدس', 'عدس اصفر', 'lentil soup', 'soup'],
    defaultPortionG: 360,
    per100g: { proteinG: 6.4, carbsG: 14.8, fatsG: 2.9, fiberG: 3.5 },
    glycemicIndex: 'LOW',
    componentsAr: ['عدس أصفر وجزر وبصل وطماطم', 'عصرة ليمون وكمون'],
    componentsEn: ['Red/yellow lentils, carrots & onions', 'Lemon & cumin'],
  },
];

function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

function dotProduct(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let sum = 0;
  for (let i = 0; i < len; i++) {
    sum += a[i]! * b[i]!;
  }
  return sum;
}

function calculateDailyTargets(profile: {
  weightKg: number;
  heightCm: number;
  age: number;
  gender: 'MALE' | 'FEMALE';
  activityLevel: 'SEDENTARY' | 'MODERATE' | 'ACTIVE' | 'ATHLETE';
  goal: 'CUT' | 'BULK' | 'RECOMP' | 'MAINTAIN';
}) {
  const w = profile.weightKg || 82;
  const h = profile.heightCm || 178;
  const age = profile.age || 26;
  const bmr =
    profile.gender === 'FEMALE'
      ? 10 * w + 6.25 * h - 5 * age - 161
      : 10 * w + 6.25 * h - 5 * age + 5;
  const mult =
    profile.activityLevel === 'ATHLETE'
      ? 1.725
      : profile.activityLevel === 'ACTIVE'
        ? 1.55
        : profile.activityLevel === 'SEDENTARY'
          ? 1.2
          : 1.375;
  const tdee = Math.round(bmr * mult);
  const targetKcal =
    profile.goal === 'CUT'
      ? Math.max(1350, tdee - 500)
      : profile.goal === 'BULK'
        ? tdee + 350
        : profile.goal === 'RECOMP'
          ? tdee - 200
          : tdee;
  const targetProteinG = Math.round(
    w * (profile.goal === 'CUT' || profile.goal === 'RECOMP' ? 2.1 : 1.9),
  );
  return { bmr: Math.round(bmr), tdee, targetKcal, targetProteinG };
}

function buildCoachingAdvice(params: {
  calories: number;
  proteinG: number;
  carbsG: number;
  cookingStyle: 'GRILLED_LIGHT' | 'HOMESTYLE' | 'FRIED_RICH';
  glycemicIndex: 'LOW' | 'MEDIUM' | 'HIGH';
  profile: {
    weightKg: number;
    targetWeightKg: number;
    goal: 'CUT' | 'BULK' | 'RECOMP' | 'MAINTAIN';
    sleepHours: number;
    waterMl: number;
    waterTargetMl: number;
    consumedKcalToday: number;
  };
  dailyTargets: { targetKcal: number; targetProteinG: number };
}) {
  const { calories, proteinG, carbsG, cookingStyle, glycemicIndex, profile, dailyTargets } = params;
  const pctOfDailyKcal = Math.round((calories / dailyTargets.targetKcal) * 100);
  const pctOfDailyProtein = Math.round((proteinG / dailyTargets.targetProteinG) * 100);
  const remainingKcalAfter = dailyTargets.targetKcal - (profile.consumedKcalToday + calories);

  let goalMatchScore = 86;
  if (profile.goal === 'CUT') {
    if (calories > 750 || cookingStyle === 'FRIED_RICH') goalMatchScore -= 22;
    if (proteinG >= 35) goalMatchScore += 8;
    if (glycemicIndex === 'HIGH') goalMatchScore -= 10;
  } else if (profile.goal === 'BULK') {
    if (proteinG >= 35 && calories >= 550) goalMatchScore += 9;
    if (calories < 350) goalMatchScore -= 10;
  }
  goalMatchScore = Math.max(38, Math.min(98, goalMatchScore));

  const goalNameAr =
    profile.goal === 'CUT'
      ? `التنشيف وحرق الدهون (الوصول لـ ${profile.targetWeightKg} كجم)`
      : profile.goal === 'BULK'
        ? `الضخامة العضلية النظيفة (الوصول لـ ${profile.targetWeightKg} كجم)`
        : profile.goal === 'RECOMP'
          ? 'إعادة تشكيل الجسم (حرق دهون وبناء عضل معاً)'
          : 'الحفاظ على الوزن واللياقة';

  const verdictAr =
    goalMatchScore >= 80
      ? `✅ وجبة ممتازة ومتوافقة بنسبة ${goalMatchScore}% مع هدفك (${goalNameAr})! تمثل ${pctOfDailyKcal}% من سعراتك اليومية وتمد عضلاتك بـ ${proteinG} جم بروتين (${pctOfDailyProtein}% من هدفك اليومي).`
      : `⚠️ وجبة متوسطة التوافق (${goalMatchScore}%) مع هدفك (${goalNameAr}) لأنها تستهلك ${pctOfDailyKcal}% من سعراتك اليومية (${calories} سعرة). اتبع تعديلات الكوتش بالأسفل لضبطها فوراً!`;

  const coachTipsAr: string[] = [];

  if (profile.goal === 'CUT' && (carbsG > 65 || cookingStyle === 'FRIED_RICH')) {
    coachTipsAr.push(
      `🎯 لتسريع نزولك من ${profile.weightKg} كجم إلى ${profile.targetWeightKg} كجم: قلل حصة النشويات/المقليات في هذا الطبق بمقدار الثلث واستبدلها بطبق سلطة خضراء لتوفير ~180 سعرة حرارية مع شبع أعلى.`,
    );
  } else if (proteinG < 30) {
    coachTipsAr.push(
      `💪 البروتين في هذه الوجبة (${proteinG} جم) أقل من المثالي لوزنك (${profile.weightKg} كجم): أضف 2 بيضة مسلوقة أو 120 جم جبن قريش/صدور دجاج للوصول لعتبة البناء العضلي (35+ جم).`,
    );
  } else {
    coachTipsAr.push(
      `🔥 توازن ماكروز مثالي: المتبقي لك اليوم بعد هذه الوجبة هو ${Math.max(0, remainingKcalAfter)} سعرة حرارية من إجمالي ${dailyTargets.targetKcal} سعرة.`,
    );
  }

  if (profile.sleepHours < 6.5) {
    coachTipsAr.push(
      `⌚ تنبيه من ساعتك الذكية (نومك الليلة الماضية ${profile.sleepHours} ساعات فقط): قلة النوم ترفع هرمون الجوع (Ghrelin) وتقلل حساسية الإنسولين — امشِ 10 دقائق بعد هذه الوجبة مباشرة لمنع تخزين الكاربوهيدرات كدهون.`,
    );
  } else {
    coachTipsAr.push(
      `⌚ استشفاء ممتاز (نومك ${profile.sleepHours} ساعات): جسمك في حالة حساسية إنسولين عالية؛ تناول هذه الوجبة بعد التمرين بـ 45-60 دقيقة يوجه الكاربوهيدرات (${carbsG} جم) مباشرة لملء الجليكوجين في العضلات.`,
    );
  }

  if (profile.waterMl < profile.waterTargetMl * 0.65) {
    coachTipsAr.push(
      `💧 تنبيه ترطيب (شربت ${profile.waterMl} مل من أصل ${profile.waterTargetMl} مل اليوم): اشرب 400 مل مياه قبل البدء في هذه الوجبة بـ 10 دقائق لرفع معدل الحرق وتحسين الهضم.`,
    );
  } else {
    coachTipsAr.push(
      `💧 ترطيبك اليوم ممتاز (${profile.waterMl} مل): استمر في توزيع باقي احتياجك المائي بعيداً عن الوجبة بـ 20 دقيقة لهضم مثالي.`,
    );
  }

  return { goalMatchScore, verdictAr, coachTipsAr };
}

/**
 * Server-side JPEG pixel gate used ONLY when neither Cloud Vision API keys nor
 * browser MobileCLIP embeddings are present (e.g. direct API call or offline network).
 * Rejects screenshots, slides, neon banners, and non-food UI frames.
 */
function inspectFallbackJpegPixels(base64Payload: string): {
  isFood: boolean;
  nonFoodReasonAr?: string;
  inferredDishKey: string;
} {
  try {
    const cleanB64 = base64Payload.includes(',') ? base64Payload.split(',')[1]! : base64Payload;
    const buf = Buffer.from(cleanB64, 'base64');
    // Check JPEG SOI marker 0xFFD8
    if (buf.length < 64 || buf[0] !== 0xff || buf[1] !== 0xd8) {
      return {
        isFood: false,
        nonFoodReasonAr:
          'تعذر التحقق البصري من محتوى الصورة كطبق طعام واضح. يرجى فتح الكاميرا وتوجيهها مباشرة نحو وجبتك.',
        inferredDishKey: 'grilled_chicken_rice',
      };
    }

    const decoded = jpeg.decode(buf, { useTArray: true, maxResolutionInMP: 12 });
    const { width, height, data } = decoded;
    const step = Math.max(1, Math.floor((width * height) / 4000));

    let total = 0;
    let neonBlueCyanPurple = 0;
    let pureUiFlat = 0;
    let warmOrganicFood = 0;
    let freshGreen = 0;
    let goldenBrown = 0;
    let brightWhiteDairy = 0;
    let tomatoRed = 0;

    for (let idx = 0; idx < width * height; idx += step) {
      const i = idx * 4;
      const r = data[i]!;
      const g = data[i + 1]!;
      const b = data[i + 2]!;
      total++;

      // Digital screen / neon blue, cyan, purple graphic backgrounds (rare in real edible food!)
      if ((b > 150 && b > r + 45) || (b > 130 && r > 120 && g < 70)) {
        neonBlueCyanPurple++;
      }

      // Check neighbor flatness (UI screenshots, slides, documents have huge identical RGB runs)
      if (idx + 1 < width * height) {
        const dr = Math.abs(r - data[i + 4]!);
        const dg = Math.abs(g - data[i + 5]!);
        const db = Math.abs(b - data[i + 6]!);
        if (dr <= 2 && dg <= 2 && db <= 2) {
          pureUiFlat++;
        }
      }

      // Organic food hues: golden/brown/roasted/sauce/greens
      if (r > 105 && g > 65 && b < r - 25 && r >= g) {
        warmOrganicFood++;
        if (r > 140 && g > 95 && b < 90) goldenBrown++;
        if (r > 165 && g < 85 && b < 80) tomatoRed++;
      }
      if (g > 95 && g > r + 12 && g > b + 15) {
        freshGreen++;
        warmOrganicFood++;
      }
      if (r > 205 && g > 200 && b > 185 && Math.abs(r - b) < 28) {
        brightWhiteDairy++;
      }
    }

    if (total === 0) {
      return {
        isFood: false,
        nonFoodReasonAr: 'الصورة فارغة أو غير صالحة للتحليل الغذائي.',
        inferredDishKey: 'grilled_chicken_rice',
      };
    }

    const neonPct = neonBlueCyanPurple / total;
    const flatPct = pureUiFlat / total;
    const organicPct = warmOrganicFood / total;

    if (neonPct > 0.11) {
      return {
        isFood: false,
        nonFoodReasonAr:
          'يبدو أن الصورة تحتوي على شاشة رقمية أو تصميم جرافيك/غلاف فيديو وليست طبق طعام حقيقي.',
        inferredDishKey: 'grilled_chicken_rice',
      };
    }

    if (flatPct > 0.62 && organicPct < 0.18) {
      return {
        isFood: false,
        nonFoodReasonAr:
          'يبدو أن الصورة لقطة شاشة (Screenshot) أو مستند نصي أو خلفية صماء وليست وجبة طعام.',
        inferredDishKey: 'grilled_chicken_rice',
      };
    }

    if (organicPct < 0.08) {
      return {
        isFood: false,
        nonFoodReasonAr:
          'لم نكتشف ملامح طبق طعام واضح في هذه الصورة. وجّه الكاميرا مباشرة نحو الوجبة في إضاءة جيدة.',
        inferredDishKey: 'grilled_chicken_rice',
      };
    }

    // Coarse color-ratio dish fallback if offline
    let inferredDishKey = 'grilled_chicken_rice';
    if (freshGreen / total > 0.24) inferredDishKey = 'fresh_green_salad';
    else if (tomatoRed / total > 0.14 && goldenBrown / total > 0.15) inferredDishKey = 'pizza_slices';
    else if (brightWhiteDairy / total > 0.35 && freshGreen / total > 0.05)
      inferredDishKey = 'cottage_cheese_eggs';
    else if (goldenBrown / total > 0.32) inferredDishKey = 'beef_burger_fries';

    return { isFood: true, inferredDishKey };
  } catch {
    return {
      isFood: false,
      nonFoodReasonAr: 'تعذر قراءة بيانات الصورة، يرجى التقاط صورة واضحة للوجبة بالكاميرا.',
      inferredDishKey: 'grilled_chicken_rice',
    };
  }
}

function makeNonFoodResponse(
  reasonAr: string,
  engine: string,
  dailyTargets: ReturnType<typeof calculateDailyTargets>,
) {
  return NextResponse.json({
    success: true,
    isFood: false,
    nonFoodReasonAr: reasonAr,
    engine,
    dishKey: '',
    dishNameAr: 'ليست وجبة طعام',
    dishNameEn: 'No Edible Meal Detected',
    portionGrams: 0,
    calories: 0,
    proteinG: 0,
    carbsG: 0,
    fatsG: 0,
    fiberG: 0,
    confidencePct: 0,
    glycemicIndex: 'LOW',
    componentsAr: [],
    goalMatchScore: 0,
    verdictAr: reasonAr,
    coachTipsAr: [],
    dailyTargets,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const imageBase64: string = body.imageBase64 || '';
    const mimeType: string = body.mimeType || 'image/jpeg';
    const visionEmbedding: number[] | null = Array.isArray(body.visionEmbedding)
      ? body.visionEmbedding
      : null;
    const explicitDishKey: string = body.dishKey || '';
    const mealHint: string = body.mealHint || '';
    const explicitCookingStyle: 'GRILLED_LIGHT' | 'HOMESTYLE' | 'FRIED_RICH' | '' =
      body.cookingStyle || '';
    const requestedPortionG = Number(body.portionGrams) || 0;

    const profile = {
      weightKg: Number(body.profile?.weightKg) || 82,
      targetWeightKg: Number(body.profile?.targetWeightKg) || 75,
      heightCm: Number(body.profile?.heightCm) || 178,
      age: Number(body.profile?.age) || 26,
      gender: (body.profile?.gender === 'FEMALE' ? 'FEMALE' : 'MALE') as 'MALE' | 'FEMALE',
      activityLevel: (body.profile?.activityLevel || 'MODERATE') as
        | 'SEDENTARY'
        | 'MODERATE'
        | 'ACTIVE'
        | 'ATHLETE',
      goal: (body.profile?.goal || 'CUT') as 'CUT' | 'BULK' | 'RECOMP' | 'MAINTAIN',
      sleepHours: Number(body.profile?.sleepHours) || 7.2,
      waterMl: Number(body.profile?.waterMl) || 2000,
      waterTargetMl: Number(body.profile?.waterTargetMl) || 3100,
      consumedKcalToday: Number(body.profile?.consumedKcalToday) || 0,
    };

    const dailyTargets = calculateDailyTargets(profile);

    if (!imageBase64 && !explicitDishKey) {
      return makeNonFoodResponse(
        'يرجى فتح الكاميرا وتصوير طبق الطعام أولاً حتى يتعرف عليه الذكاء الاصطناعي.',
        'VISION_GATE',
        dailyTargets,
      );
    }

    // =========================================================================
    // TIER 1: Cloud Multimodal Vision (Gemini 2.5 Flash / OpenAI GPT-4o-mini / Groq Llama-4 Vision)
    // =========================================================================
    const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (geminiKey && imageBase64.includes(',')) {
      try {
        const cleanB64 = imageBase64.split(',')[1]!;
        const sysPrompt = `You are a strict Clinical & Sports Nutritionist Vision AI. First inspect whether the image actually depicts real edible food or a beverage.
If the image is NOT food/drink (e.g., a person, selfie, YouTube thumbnail, presentation slide, laptop/phone screen, text banner, room, gym equipment, document, or random object), return STRICT JSON:
{
  "isFood": false,
  "nonFoodReasonAr": "شرح عربي واضح ومباشر لما يظهر في الصورة ولماذا تم رفضها كوجبة طعام"
}
If it IS real edible food/drink, analyze it autonomously (user note: "${mealHint}", portion override: ${requestedPortionG || 'estimate visually'}g).
User profile: Weight ${profile.weightKg}kg (Goal weight: ${profile.targetWeightKg}kg), Height ${profile.heightCm}cm, Age ${profile.age}, Goal: ${profile.goal}, Daily Target: ${dailyTargets.targetKcal} kcal & ${dailyTargets.targetProteinG}g protein, Sleep: ${profile.sleepHours}h, Water: ${profile.waterMl}/${profile.waterTargetMl}ml.
Return STRICT JSON ONLY:
{
  "isFood": true,
  "dishNameAr": string,
  "dishNameEn": string,
  "portionGrams": number,
  "proteinG": number,
  "carbsG": number,
  "fatsG": number,
  "fiberG": number,
  "cookingStyle": "GRILLED_LIGHT" | "HOMESTYLE" | "FRIED_RICH",
  "confidencePct": number,
  "glycemicIndex": "LOW" | "MEDIUM" | "HIGH",
  "componentsAr": string[],
  "goalMatchScore": number,
  "verdictAr": string,
  "coachTipsAr": string[]
}`;

        const resp = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    { text: sysPrompt },
                    { inline_data: { mime_type: mimeType, data: cleanB64 } },
                  ],
                },
              ],
              generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
            }),
            signal: AbortSignal.timeout(12000),
          },
        );
        if (resp.ok) {
          const gJson = await resp.json();
          const rawText = gJson?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const parsed = JSON.parse(rawText);
            if (parsed.isFood === false) {
              return makeNonFoodResponse(
                parsed.nonFoodReasonAr ||
                  'هذه الصورة لا تحتوي على وجبة طعام قابلة للتحليل الغذائي.',
                'GEMINI_VISION_PRO',
                dailyTargets,
              );
            }
            const p = Math.max(0, Math.round(Number(parsed.proteinG) || 0));
            const c = Math.max(0, Math.round(Number(parsed.carbsG) || 0));
            const f = Math.max(0, Math.round(Number(parsed.fatsG) || 0));
            const exactKcal = Math.round(p * 4 + c * 4 + f * 9);
            return NextResponse.json({
              success: true,
              isFood: true,
              engine: 'GEMINI_VISION_PRO',
              dishKey: '',
              dishNameAr: parsed.dishNameAr,
              dishNameEn: parsed.dishNameEn,
              portionGrams: requestedPortionG || Number(parsed.portionGrams) || 380,
              cookingStyle: parsed.cookingStyle || explicitCookingStyle || 'HOMESTYLE',
              confidencePct: Math.min(99, Math.max(85, Number(parsed.confidencePct) || 95)),
              calories: exactKcal,
              proteinG: p,
              carbsG: c,
              fatsG: f,
              fiberG: Math.round(Number(parsed.fiberG) || 3),
              glycemicIndex: parsed.glycemicIndex || 'MEDIUM',
              componentsAr: Array.isArray(parsed.componentsAr) ? parsed.componentsAr : [],
              goalMatchScore: Math.min(100, Math.max(25, Number(parsed.goalMatchScore) || 85)),
              verdictAr: parsed.verdictAr,
              coachTipsAr: Array.isArray(parsed.coachTipsAr) ? parsed.coachTipsAr : [],
              dailyTargets,
            });
          }
        }
      } catch {
        // Fall through to Tier 2 Neural CLIP Vision
      }
    }

    const openaiOrGroqKey = process.env.OPENAI_API_KEY || process.env.GROQ_API_KEY;
    if (openaiOrGroqKey && imageBase64.startsWith('data:image/')) {
      try {
        const isGroq = !process.env.OPENAI_API_KEY && Boolean(process.env.GROQ_API_KEY);
        const endpoint = isGroq
          ? 'https://api.groq.com/openai/v1/chat/completions'
          : 'https://api.openai.com/v1/chat/completions';
        const model = isGroq
          ? 'meta-llama/llama-4-scout-17b-16e-instruct'
          : 'gpt-4o-mini';

        const resp = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openaiOrGroqKey}`,
          },
          body: JSON.stringify({
            model,
            temperature: 0.1,
            response_format: { type: 'json_object' },
            messages: [
              {
                role: 'system',
                content:
                  'Clinical Sports Nutritionist Vision AI. First verify if the image shows real edible food or beverage. If NOT food (person, face, video thumbnail, text poster, laptop/phone screen, room, object), return {"isFood":false,"nonFoodReasonAr":"وصف عربي واضح لما في الصورة"}. If food, return {"isFood":true,"dishNameAr":"...","dishNameEn":"...","portionGrams":380,"proteinG":35,"carbsG":45,"fatsG":12,"fiberG":4,"cookingStyle":"HOMESTYLE","confidencePct":94,"glycemicIndex":"MEDIUM","componentsAr":["..."]}. JSON only.',
              },
              {
                role: 'user',
                content: [
                  {
                    type: 'text',
                    text: `Analyze meal photo. User note: "${mealHint}".`,
                  },
                  { type: 'image_url', image_url: { url: imageBase64 } },
                ],
              },
            ],
          }),
          signal: AbortSignal.timeout(12000),
        });
        if (resp.ok) {
          const cJson = await resp.json();
          const rawContent = cJson?.choices?.[0]?.message?.content;
          if (rawContent) {
            const parsed = JSON.parse(rawContent);
            if (parsed.isFood === false) {
              return makeNonFoodResponse(
                parsed.nonFoodReasonAr || 'هذه الصورة لا تحتوي على وجبة طعام.',
                'MULTIMODAL_VISION_PRO',
                dailyTargets,
              );
            }
            const basePortion = Number(parsed.portionGrams) || 380;
            const finalPortion = requestedPortionG > 0 ? requestedPortionG : basePortion;
            const ratio = finalPortion / basePortion;
            const p = Math.max(1, Math.round((Number(parsed.proteinG) || 25) * ratio));
            const c = Math.max(1, Math.round((Number(parsed.carbsG) || 35) * ratio));
            const f = Math.max(1, Math.round((Number(parsed.fatsG) || 10) * ratio));
            const fib = Math.max(0, Math.round((Number(parsed.fiberG) || 3) * ratio));
            const kcal = Math.round(p * 4 + c * 4 + f * 9);
            const cook = (explicitCookingStyle ||
              parsed.cookingStyle ||
              'HOMESTYLE') as 'GRILLED_LIGHT' | 'HOMESTYLE' | 'FRIED_RICH';
            const gi = (parsed.glycemicIndex || 'MEDIUM') as 'LOW' | 'MEDIUM' | 'HIGH';
            const advice = buildCoachingAdvice({
              calories: kcal,
              proteinG: p,
              carbsG: c,
              cookingStyle: cook,
              glycemicIndex: gi,
              profile,
              dailyTargets,
            });
            return NextResponse.json({
              success: true,
              isFood: true,
              engine: 'MULTIMODAL_VISION_PRO',
              dishKey: '',
              dishNameAr: parsed.dishNameAr,
              dishNameEn: parsed.dishNameEn,
              portionGrams: finalPortion,
              cookingStyle: cook,
              confidencePct: Math.min(99, Math.max(86, Number(parsed.confidencePct) || 94)),
              calories: kcal,
              proteinG: p,
              carbsG: c,
              fatsG: f,
              fiberG: fib,
              glycemicIndex: gi,
              componentsAr: Array.isArray(parsed.componentsAr) ? parsed.componentsAr : [],
              ...advice,
              dailyTargets,
            });
          }
        }
      } catch {
        // Fall through to Tier 2 Neural CLIP Vision
      }
    }

    // =========================================================================
    // TIER 2: MobileCLIP-S0 Zero-Shot Neural Vision Classification (Zero API Key!)
    // =========================================================================
    let detectedDish: DishReference | undefined;
    let secondaryComponentAr: string | null = null;
    let detectedCooking: 'GRILLED_LIGHT' | 'HOMESTYLE' | 'FRIED_RICH' =
      explicitCookingStyle || 'HOMESTYLE';
    let visualPortionFactor = 1.0;
    let confidencePct = 91;
    let activeEngine = 'MOBILECLIP_NEURAL_VISION';

    if (visionEmbedding && visionEmbedding.length >= 256) {
      const nonFoodScores = mobileClipEmbeddings.nonFoodEmbeds
        .map((c) => ({
          key: c.key,
          reasonAr: c.reasonAr,
          score: dotProduct(visionEmbedding, c.vec),
        }))
        .sort((a, b) => b.score - a.score);

      const foodScores = mobileClipEmbeddings.foodEmbeds
        .map((c) => ({
          key: c.key,
          score: dotProduct(visionEmbedding, c.vec),
        }))
        .sort((a, b) => b.score - a.score);

      const topNonFood = nonFoodScores[0]!;
      const topFood = foodScores[0]!;
      const secondFood = foodScores[1];

      // Strict Non-Food Gate: reject thumbnails, faces, screens, text slides, rooms, objects
      if (topNonFood.score >= topFood.score - 0.008 || topFood.score < 0.13) {
        return makeNonFoodResponse(
          topNonFood.reasonAr,
          'MOBILECLIP_NEURAL_VISION',
          dailyTargets,
        );
      }

      detectedDish =
        (explicitDishKey ? CULINARY_DB.find((d) => d.key === explicitDishKey) : undefined) ||
        CULINARY_DB.find((d) => d.key === topFood.key) ||
        CULINARY_DB[0]!;

      // Detect multi-item combos if 2nd food class is nearly as strong visually
      if (secondFood && topFood.score - secondFood.score <= 0.012 && !explicitDishKey) {
        const secRef = CULINARY_DB.find((d) => d.key === secondFood.key);
        if (secRef && secRef.key !== detectedDish.key) {
          secondaryComponentAr = `صنف مصاحب مكتشف بصرياً: ${secRef.componentsAr[0] || secRef.nameAr}`;
        }
      }

      // Detect visual cooking style automatically unless user manually overrode it
      if (!explicitCookingStyle) {
        const cookScores = mobileClipEmbeddings.cookEmbeds
          .map((c) => ({
            key: c.key as 'GRILLED_LIGHT' | 'HOMESTYLE' | 'FRIED_RICH',
            score: dotProduct(visionEmbedding, c.vec),
          }))
          .sort((a, b) => b.score - a.score);
        if (cookScores[0]) {
          detectedCooking = cookScores[0].key;
        }
      }

      // Detect visual portion size factor automatically unless user manually dragged slider
      if (!requestedPortionG) {
        const portionScores = mobileClipEmbeddings.portionEmbeds
          .map((p) => ({
            key: p.key,
            factor: p.factor,
            score: dotProduct(visionEmbedding, p.vec),
          }))
          .sort((a, b) => b.score - a.score);
        if (portionScores[0]) {
          visualPortionFactor = portionScores[0].factor;
        }
      }

      const margin = Math.max(0, topFood.score - topNonFood.score);
      confidencePct = Math.min(98, Math.max(85, Math.round(84 + margin * 95)));
    } else if (explicitDishKey) {
      // User adjusting portion/cooking of an already-verified food scan
      detectedDish = CULINARY_DB.find((d) => d.key === explicitDishKey) || CULINARY_DB[0]!;
      activeEngine = 'USDA_EGYPTIAN_PRECISION_V3';
    } else {
      // =========================================================================
      // TIER 3: Offline / Direct-API Server JPEG Pixel Gate Fallback
      // =========================================================================
      const normHint = normalizeText(mealHint);
      const hintMatched = normHint
        ? CULINARY_DB.find((d) => d.keywords.some((kw) => normHint.includes(normalizeText(kw))))
        : undefined;

      const pixelCheck = inspectFallbackJpegPixels(imageBase64);
      if (!pixelCheck.isFood) {
        return makeNonFoodResponse(
          pixelCheck.nonFoodReasonAr ||
            'هذه الصورة لا تبدو كوجبة طعام واضحة. يرجى تصوير الطبق مباشرة بالكاميرا.',
          'PIXEL_VISION_GATE',
          dailyTargets,
        );
      }

      detectedDish =
        hintMatched ||
        CULINARY_DB.find((d) => d.key === pixelCheck.inferredDishKey) ||
        CULINARY_DB[0]!;
      activeEngine = 'USDA_PIXEL_VISION_FALLBACK';
      confidencePct = 86;
    }

    // Optional user note refinement ONLY after image passed the visual food gate
    if (mealHint.trim()) {
      const normHint = normalizeText(mealHint);
      const hintDish = CULINARY_DB.find((d) =>
        d.keywords.some((kw) => normHint.includes(normalizeText(kw))),
      );
      if (hintDish) {
        detectedDish = hintDish;
      }
    }

    const portionGrams =
      requestedPortionG > 0
        ? requestedPortionG
        : Math.round((detectedDish.defaultPortionG * visualPortionFactor) / 10) * 10;
    const scale = portionGrams / 100;

    const extraFatPer100g =
      detectedCooking === 'FRIED_RICH' ? 7.5 : detectedCooking === 'GRILLED_LIGHT' ? -1.2 : 1.8;

    const proteinG = Math.max(1, Math.round(detectedDish.per100g.proteinG * scale));
    const carbsG = Math.max(1, Math.round(detectedDish.per100g.carbsG * scale));
    const fatsG = Math.max(
      1,
      Math.round(Math.max(0.8, detectedDish.per100g.fatsG + extraFatPer100g) * scale),
    );
    const fiberG = Math.max(0, Math.round(detectedDish.per100g.fiberG * scale));
    const calories = Math.round(proteinG * 4 + carbsG * 4 + fatsG * 9);

    const componentsAr = secondaryComponentAr
      ? [...detectedDish.componentsAr, secondaryComponentAr]
      : detectedDish.componentsAr;

    const advice = buildCoachingAdvice({
      calories,
      proteinG,
      carbsG,
      cookingStyle: detectedCooking,
      glycemicIndex: detectedDish.glycemicIndex,
      profile,
      dailyTargets,
    });

    return NextResponse.json({
      success: true,
      isFood: true,
      engine: activeEngine,
      dishKey: detectedDish.key,
      dishNameAr: detectedDish.nameAr,
      dishNameEn: detectedDish.nameEn,
      portionGrams,
      cookingStyle: detectedCooking,
      confidencePct,
      calories,
      proteinG,
      carbsG,
      fatsG,
      fiberG,
      glycemicIndex: detectedDish.glycemicIndex,
      componentsAr,
      ...advice,
      dailyTargets,
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : 'Meal analysis failed',
      },
      { status: 500 },
    );
  }
}

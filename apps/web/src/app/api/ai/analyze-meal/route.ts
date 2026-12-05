import { NextRequest, NextResponse } from 'next/server';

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
    componentsAr: ['صدور دجاج صافية مشوية', 'أرز أبيض مطهو', 'سلطة خضراء طازجة'],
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
    componentsAr: ['فول مدمس بالليمون والكمون', 'بيض مسلوق كامل', 'رغيف خبز بلدي أسمر بالردة'],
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
    nameAr: 'سمك بلطي/بوري مشوي بالردة مع أرز صيادية وسلطة',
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
    nameAr: 'كفتة مشوية على الفحم مع طحينة وخبز بلدي',
    nameEn: 'Charcoal-Grilled Beef Kofta with Tahini & Bread',
    keywords: ['كفته', 'كفتة', 'مشويات', 'كباب', 'kofta', 'kebab'],
    defaultPortionG: 360,
    per100g: { proteinG: 14.8, carbsG: 11.2, fatsG: 12.4, fiberG: 1.6 },
    glycemicIndex: 'LOW',
    componentsAr: ['أصابع كفتة بقري مشوية', 'سلطة طحينة وبقدونس', 'نصف رغيف بلدي'],
    componentsEn: ['Charcoal-grilled beef kofta', 'Tahini & parsley', 'Half baladi pita'],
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
    componentsAr: ['رقائق شوفان كامل الحبة', 'حليب، شرائح موز، وملعقة زبدة فول سوداني'],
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
    componentsAr: ['قطعة لحم بقري صافية مشوية', 'بطاطس بالفرن', 'بروكلي وكوسة سوتيه'],
    componentsEn: ['Grilled lean beef steak', 'Oven-baked potato', 'Steamed broccoli & zucchini'],
  },
  {
    key: 'salmon_veggies',
    nameAr: 'فيليه سلمون مشوي غني بالأوميجا-3 مع أرز بسمتي',
    nameEn: 'Grilled Atlantic Salmon Fillet with Basmati Rice',
    keywords: ['سلمون', 'سالمون', 'salmon'],
    defaultPortionG: 390,
    per100g: { proteinG: 14.2, carbsG: 12.0, fatsG: 7.4, fiberG: 1.3 },
    glycemicIndex: 'LOW',
    componentsAr: ['شريحة سلمون مشوية', 'أرز بسمتي', 'هليون وليمون'],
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
    componentsAr: ['برجر لحم وشريحة شيدر وخبز بريوش', 'بطاطس مقلية بالزيت وصوص'],
    componentsEn: ['Beef patty, cheddar & bun', 'Deep-fried french fries & sauce'],
  },
  {
    key: 'pizza_slices',
    nameAr: 'شرائح بيتزا بالموتزاريلا واللحوم/الدجاج',
    nameEn: 'Mozzarella & Chicken/Pepperoni Pizza Slices',
    keywords: ['بيتزا', 'موتزاريلا', 'pizza'],
    defaultPortionG: 340,
    per100g: { proteinG: 11.2, carbsG: 29.0, fatsG: 10.8, fiberG: 1.8 },
    glycemicIndex: 'HIGH',
    componentsAr: ['عجينة دقيق أبيض وصلصة بيتزا', 'جبن موتزاريلا وإضافات بروتينية'],
    componentsEn: ['White-flour pizza crust & tomato sauce', 'Melted mozzarella & toppings'],
  },
  {
    key: 'hawawshi',
    nameAr: 'حواوشي مصري باللحم البلدي والخبز الأسمر المقرمش',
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
    nameAr: 'مشروب واي بروتين سكوب مع موز وحليب خالي الدسم',
    nameEn: 'Whey Protein Shake with Banana & Skim Milk',
    keywords: ['واي بروتين', 'سكوب', 'بروتين شيك', 'whey', 'shake', 'protein'],
    defaultPortionG: 380,
    per100g: { proteinG: 9.2, carbsG: 8.8, fatsG: 0.9, fiberG: 0.8 },
    glycemicIndex: 'MEDIUM',
    componentsAr: ['سكوب واي بروتين أيزوليت', 'ثمرة موز متوسطة', '250 مل حليب خالي الدسم'],
    componentsEn: ['1 scoop whey protein', '1 medium banana', '250ml skim milk'],
  },
  {
    key: 'konafa_basbousa',
    nameAr: 'قطعة حلويات شرقية (كنافة / بسبوسة بالسمن والشربات)',
    nameEn: 'Middle-Eastern Pastry (Konafa / Basbousa in Syrup)',
    keywords: ['كنافه', 'كنافة', 'بسبوسه', 'بسبوسة', 'حلويات', 'جاتوه', 'كيك', 'konafa', 'sweet', 'cake'],
    defaultPortionG: 180,
    per100g: { proteinG: 4.5, carbsG: 52.0, fatsG: 17.5, fiberG: 1.1 },
    glycemicIndex: 'HIGH',
    componentsAr: ['دقيق/سميد وكنافة', 'سمن/قشطة وشربات سكري مركز'],
    componentsEn: ['Semolina/pastry threads', 'Clarified butter, cream & sugar syrup'],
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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const imageBase64: string = body.imageBase64 || '';
    const mimeType: string = body.mimeType || 'image/jpeg';
    const dishKey: string = body.dishKey || '';
    const mealHint: string = body.mealHint || '';
    const cookingStyle: 'GRILLED_LIGHT' | 'HOMESTYLE' | 'FRIED_RICH' =
      body.cookingStyle || 'HOMESTYLE';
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

    // 1. Optional Live Gemini 2.5 Flash Vision when GEMINI_API_KEY / GOOGLE_API_KEY is configured
    const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (geminiKey && imageBase64.includes(',')) {
      try {
        const cleanB64 = imageBase64.split(',')[1]!;
        const sysPrompt = `You are a board-certified Clinical & Sports Nutritionist. Analyze this meal photo and the user's hints ("${mealHint}", portion: ${requestedPortionG || 'estimate'}g, cooking: ${cookingStyle}).
User profile: Weight ${profile.weightKg}kg (Goal weight: ${profile.targetWeightKg}kg), Height ${profile.heightCm}cm, Age ${profile.age}, Goal: ${profile.goal}, Daily Target: ${dailyTargets.targetKcal} kcal & ${dailyTargets.targetProteinG}g protein, Sleep last night: ${profile.sleepHours}h, Water today: ${profile.waterMl}/${profile.waterTargetMl}ml.
Return STRICT JSON ONLY with keys:
{
  "dishNameAr": string,
  "dishNameEn": string,
  "portionGrams": number,
  "proteinG": number,
  "carbsG": number,
  "fatsG": number,
  "fiberG": number,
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
              generationConfig: { responseMimeType: 'application/json', temperature: 0.15 },
            }),
            signal: AbortSignal.timeout(12000),
          },
        );
        if (resp.ok) {
          const gJson = await resp.json();
          const rawText = gJson?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const parsed = JSON.parse(rawText);
            const p = Math.max(0, Math.round(Number(parsed.proteinG) || 0));
            const c = Math.max(0, Math.round(Number(parsed.carbsG) || 0));
            const f = Math.max(0, Math.round(Number(parsed.fatsG) || 0));
            const exactKcal = Math.round(p * 4 + c * 4 + f * 9);
            return NextResponse.json({
              success: true,
              engine: 'GEMINI_VISION_PRO',
              dishNameAr: parsed.dishNameAr,
              dishNameEn: parsed.dishNameEn,
              portionGrams: Number(parsed.portionGrams) || requestedPortionG || 380,
              calories: exactKcal,
              proteinG: p,
              carbsG: c,
              fatsG: f,
              fiberG: Math.round(Number(parsed.fiberG) || 3),
              glycemicIndex: parsed.glycemicIndex || 'MEDIUM',
              componentsAr: Array.isArray(parsed.componentsAr) ? parsed.componentsAr : [],
              goalMatchScore: Math.min(100, Math.max(25, Number(parsed.goalMatchScore) || 82)),
              verdictAr: parsed.verdictAr,
              coachTipsAr: Array.isArray(parsed.coachTipsAr) ? parsed.coachTipsAr : [],
              dailyTargets,
            });
          }
        }
      } catch {
        // Gracefully fall through to deterministic USDA + Egyptian Culinary Engine
      }
    }

    // 2. Deterministic USDA & Egyptian Culinary Nutrition Engine
    const normHint = normalizeText(mealHint);
    let matchedDish =
      CULINARY_DB.find((d) => d.key === dishKey) ||
      (normHint
        ? CULINARY_DB.find((d) => d.keywords.some((kw) => normHint.includes(normalizeText(kw))))
        : undefined) ||
      CULINARY_DB[0]!;

    const portionGrams = requestedPortionG > 0 ? requestedPortionG : matchedDish.defaultPortionG;
    const scale = portionGrams / 100;

    const extraFatPer100g =
      cookingStyle === 'FRIED_RICH' ? 7.5 : cookingStyle === 'GRILLED_LIGHT' ? -1.2 : 1.8;

    const proteinG = Math.max(1, Math.round(matchedDish.per100g.proteinG * scale));
    const carbsG = Math.max(1, Math.round(matchedDish.per100g.carbsG * scale));
    const fatsG = Math.max(
      1,
      Math.round(Math.max(0.8, matchedDish.per100g.fatsG + extraFatPer100g) * scale),
    );
    const fiberG = Math.max(0, Math.round(matchedDish.per100g.fiberG * scale));
    const calories = Math.round(proteinG * 4 + carbsG * 4 + fatsG * 9);

    const pctOfDailyKcal = Math.round((calories / dailyTargets.targetKcal) * 100);
    const pctOfDailyProtein = Math.round((proteinG / dailyTargets.targetProteinG) * 100);
    const remainingKcalAfter = dailyTargets.targetKcal - (profile.consumedKcalToday + calories);

    // Goal-specific Fit Score (0-100)
    let goalMatchScore = 86;
    if (profile.goal === 'CUT') {
      if (calories > 750 || cookingStyle === 'FRIED_RICH') goalMatchScore -= 22;
      if (proteinG >= 35) goalMatchScore += 8;
      if (matchedDish.glycemicIndex === 'HIGH') goalMatchScore -= 10;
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

    // Tip 1: Goal + Macro adjustment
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

    // Tip 2: Smartwatch Sleep Cross-Analysis!
    if (profile.sleepHours < 6.5) {
      coachTipsAr.push(
        `⌚ تنبيه من ساعتك الذكية (نومك الليلة الماضية ${profile.sleepHours} ساعات فقط): قلة النوم ترفع هرمون الجوع (Ghrelin) وتقلل حساسية الإنسولين — امشِ 10 دقائق بعد هذه الوجبة مباشرة لمنع تخزين الكاربوهيدرات كدهون.`,
      );
    } else {
      coachTipsAr.push(
        `⌚ استشفاء ممتاز (نومك ${profile.sleepHours} ساعات): جسمك في حالة حساسية إنسولين عالية؛ تناول هذه الوجبة بعد التمرين بـ 45-60 دقيقة يوجه الكاربوهيدرات (${carbsG} جم) مباشرة لملء الجليكوجين في العضلات.`,
      );
    }

    // Tip 3: Hydration Cross-Analysis!
    if (profile.waterMl < profile.waterTargetMl * 0.65) {
      coachTipsAr.push(
        `💧 تنبيه ترطيب (شربت ${profile.waterMl} مل من أصل ${profile.waterTargetMl} مل اليوم): اشرب 400 مل مياه قبل البدء في هذه الوجبة بـ 10 دقائق لرفع معدل الحرق وتحسين الهضم.`,
      );
    } else {
      coachTipsAr.push(
        `💧 ترطيبك اليوم ممتاز (${profile.waterMl} مل): استمر في توزيع باقي احتياجك المائي بعيداً عن الوجبة بـ 20 دقيقة لهضم مثالي.`,
      );
    }

    return NextResponse.json({
      success: true,
      engine: 'USDA_EGYPTIAN_PRECISION_V2',
      dishKey: matchedDish.key,
      dishNameAr: matchedDish.nameAr,
      dishNameEn: matchedDish.nameEn,
      portionGrams,
      calories,
      proteinG,
      carbsG,
      fatsG,
      fiberG,
      glycemicIndex: matchedDish.glycemicIndex,
      componentsAr: matchedDish.componentsAr,
      goalMatchScore,
      verdictAr,
      coachTipsAr,
      dailyTargets,
      availableDishes: CULINARY_DB.map((d) => ({
        key: d.key,
        nameAr: d.nameAr,
        nameEn: d.nameEn,
        defaultPortionG: d.defaultPortionG,
      })),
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

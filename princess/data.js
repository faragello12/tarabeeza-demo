// Princess Cafe & Restaurant — data for the custom Tarabeeza prototype.
// Every item, description and price below is copied from Princess's printed menu (Google Drive, 37 pages):
// breakfast p.3, chicken plates p.12, pizza p.28, crepe p.33, ice cream and fruits p.37.
// The folder has no drinks menu, so there are no drinks here; the bar station gets ice cream and fruit.
window.PRINCESS = {
  name: "Princess",
  sub: "Cafe & Restaurant",
  serviceRate: 0.12,   // printed on every menu page: 14% taxes + 12% service
  vatRate: 0.14,
  sections: [
    { id: "A", name: "الصالة الداخلية", captain: "أحمد", tables: [1, 2, 3, 4, 5, 6, 7, 8] },
    { id: "B", name: "التراس", captain: "كريم", tables: [9, 10, 11, 12, 13, 14, 15, 16] },
    { id: "C", name: "الدور العلوي", captain: "مصطفى", tables: [17, 18, 19, 20, 21, 22, 23, 24] }
  ],
  stations: { bar: "البار", kitchen: "المطبخ" },
  cats: [
    { id: "breakfast", en: "Breakfast", ar: "فطار", img: "img/breakfast.jpg", station: "kitchen" },
    { id: "chicken", en: "Chicken Plates", ar: "أطباق دجاج", img: "img/chicken.jpg", station: "kitchen",
      note: "يُقدم مع ٢ أطباق جانبية من اختيارك", sides: ["خضار سوتيه", "بطاطس بيوريه", "أرز", "فرايز"] },
    { id: "pizza", en: "Pizza", ar: "بيتزا", img: "img/pizza.jpg", station: "kitchen", sizes: ["M", "F"] },
    { id: "crepe", en: "Crepe", ar: "كريب", img: "img/crepe.jpg", station: "kitchen" },
    { id: "icecream", en: "Ice Cream & Fruits", ar: "آيس كريم وفاكهة", img: "img/icecream.jpg", station: "bar" }
  ],
  items: [
    { id: "b1", cat: "breakfast", en: "Classic Breakfast", ar: "فطار كلاسيك", price: 149, desc: "بيض من اختيارك - زبده - مربى - سوسيس - بطاطس فارم - شاي لاتيه" },
    { id: "b2", cat: "breakfast", en: "Estebahet Princess", ar: "اصطباحة برنسيس", price: 139, desc: "بيض من اختيارك - فول من اختيارك - جبنة طماطم - فلافل - شاي ذرده" },
    { id: "b3", cat: "breakfast", en: "Special Breakfast", ar: "فطار اسبشيال", price: 149, desc: "بيض سكرامبل - سوسيس - توست - جبنة مقليه - جبنة بيضاء - زيتون - برتقال" },
    { id: "b4", cat: "breakfast", en: "Princess Breakfast Senya", ar: "صينية فطار برنسيس (تكفي فردين)", price: 230, desc: "طبق فول - طبق لبنة - حمص - بوريه - مشكل جبن - خضار - بتنجان متبل - بيض شكشوكة - فلافل - جبنة بالطماطم" },
    { id: "b6", cat: "breakfast", en: "Family Breakfast Senya", ar: "صينية فطار العيلة", price: 290, desc: "هوت دوج - بيض عمدة - بيض اسكرامبل - جبنة طماطم - خضار - مش بالطماطم - بوريه - نص فطيرة مشلتت وسط - عسل - مربى - قشطة - زبدة" },
    { id: "b5", cat: "breakfast", en: "Meshaltet Meal", ar: "وجبة مشلتت", price: 230, desc: "مشلتت وسط - عسل أبيض - عسل أسود - مش - قشطة" },
    { id: "b7", cat: "breakfast", en: "Medium Meshaltet", ar: "مشلتت وسط", price: 180 },
    { id: "b8", cat: "breakfast", en: "Large Meshaltet", ar: "مشلتت كبير", price: 260 },
    { id: "b9", cat: "breakfast", en: "Hot Dog with Eggs Pan", ar: "طاسة سوسيس بالبيض", price: 155, desc: "هوت دوج مقطع - بصل - فلفل ألوان - زبدة - ثوم - بيض على الوجه" },
    { id: "b10", cat: "breakfast", en: "Sausage with Eggs Pan", ar: "طاسة سجق بيض", price: 159, desc: "سجق بلدي - بصل - فلفل ألوان - زبدة - ثوم - جبنة ميكس - بيض على الوجه" },

    { id: "c1", cat: "chicken", en: "Chicken Grilled", ar: "تشيكن جريل", price: 321 },
    { id: "c2", cat: "chicken", en: "Chicken Panne", ar: "تشيكن بانيه", price: 330 },
    { id: "c3", cat: "chicken", en: "Chicken Fajita", ar: "تشيكن فاهيتا", price: 335 },
    { id: "c6", cat: "chicken", en: "Chicken Sweet Chilli", ar: "تشيكن سويت شيلي", price: 336 },
    { id: "c4", cat: "chicken", en: "Chicken Curry", ar: "تشيكن كاري", price: 336 },
    { id: "c7", cat: "chicken", en: "Chicken Cheese", ar: "تشيكن تشيز", price: 336 },
    { id: "c8", cat: "chicken", en: "Chicken Lemon", ar: "تشيكن ليمون", price: 336 },
    { id: "c5", cat: "chicken", en: "Chicken Deli", ar: "تشيكن ديلي", price: 340, desc: "صدور فراخ - ديلي صوص الكريمي - شبت - طماطم شيري" },

    { id: "p1", cat: "pizza", en: "Margherita", ar: "مارجريتا", price: { M: 219, F: 300 } },
    { id: "p6", cat: "pizza", en: "Vegetables", ar: "خضروات", price: { M: 221, F: 302 } },
    { id: "p2", cat: "pizza", en: "Alexandrian Soujouk", ar: "سجق اسكندراني", price: { M: 232, F: 325 } },
    { id: "p7", cat: "pizza", en: "Hot Dog", ar: "هوت دوج", price: { M: 238, F: 325 } },
    { id: "p3", cat: "pizza", en: "Mushroom", ar: "مشروم", price: { M: 239, F: 326 } },
    { id: "p8", cat: "pizza", en: "Salami", ar: "سلامي", price: { M: 244, F: 342 } },
    { id: "p4", cat: "pizza", en: "Pepperoni", ar: "بيبروني", price: { M: 244, F: 342 } },
    { id: "p9", cat: "pizza", en: "Minced Meat", ar: "لحم مفروم", price: { M: 245, F: 330 } },
    { id: "p10", cat: "pizza", en: "Tuna", ar: "تونة", price: { M: 255, F: 350 } },
    { id: "p11", cat: "pizza", en: "Chicken", ar: "تشيكن", price: { M: 257, F: 348 } },
    { id: "p5", cat: "pizza", en: "Chicken Sweet Chilli", ar: "تشيكن سويت شيلي", price: { M: 260, F: 351 } },

    { id: "k1", cat: "crepe", en: "Crepe Nutella", ar: "كريب نوتيلا", price: 170 },
    { id: "k6", cat: "crepe", en: "Crepe Nutella with Banana", ar: "كريب نوتيلا بالموز", price: 185 },
    { id: "k2", cat: "crepe", en: "Crepe Lotus", ar: "كريب لوتس", price: 180 },
    { id: "k7", cat: "crepe", en: "Crepe Fruits", ar: "كريب فواكه", price: 180 },
    { id: "k8", cat: "crepe", en: "Crepe Nutella with Nuts", ar: "كريب نوتيلا بالمكسرات", price: 190 },
    { id: "k3", cat: "crepe", en: "Crepe Pistachio", ar: "كريب فسدق", price: 205 },
    { id: "k4", cat: "crepe", en: "Crepe Dubai Princess", ar: "كريب دبي برنسيس", price: 215 },
    { id: "k9", cat: "crepe", en: "Fettuccine Crepe with Ice Cream", ar: "كريب فيتوتشيني بالآيس كريم", price: 227 },
    { id: "k10", cat: "crepe", en: "Kinder Pancake", ar: "بان كيك كيندر", price: 180 },
    { id: "k11", cat: "crepe", en: "Pistachio Pancake", ar: "بان كيك فستق", price: 185 },
    { id: "k12", cat: "crepe", en: "Nutella Pancake", ar: "بان كيك نوتيلا", price: 169 },
    { id: "k13", cat: "crepe", en: "Lotus Pancake", ar: "بان كيك لوتس", price: 179 },
    { id: "k5", cat: "crepe", en: "Princess Pancake", ar: "بان كيك برنسيس", price: 199 },

    { id: "i1", cat: "icecream", en: "Ice Cream Banana Boat", ar: "آيس كريم بانانا بوت", price: 150, desc: "٣ بولة آيس كريم - صوص كراميل - موز - كريمة مخفوقة" },
    { id: "i6", cat: "icecream", en: "Ice Cream with Soda", ar: "آيس كريم مع صودا", price: 150, desc: "٢ بولة آيس كريم فانيليا - سبرايت" },
    { id: "i2", cat: "icecream", en: "Ice Cream Romeo", ar: "آيس كريم روميو", price: 155, desc: "مانجو - فانيليا - فواكه - مكسرات" },
    { id: "i3", cat: "icecream", en: "Ice Cream Havana", ar: "آيس كريم هافانا", price: 165, desc: "٣ بولة آيس كريم من اختيارك - صوص شوكولاتة - قطع فواكه" },
    { id: "i4", cat: "icecream", en: "Ice Cream Princess", ar: "آيس كريم برنسيس", price: 185, desc: "٤ بولة آيس كريم من اختيارك - فواكه طازجة - عسل - صوص فراولة" },
    { id: "i5", cat: "icecream", en: "Ice Fruit Salad", ar: "آيس فروت سلاد", price: 175 },
    { id: "f1", cat: "icecream", en: "Small Fruit Plate", ar: "طبق فاكهة صغير", price: 200 },
    { id: "f2", cat: "icecream", en: "Medium Fruit Plate", ar: "طبق فاكهة وسط", price: 350 },
    { id: "f3", cat: "icecream", en: "Jumbo Fruit Plate", ar: "طبق فاكهة جامبو", price: 450 }
  ]
};

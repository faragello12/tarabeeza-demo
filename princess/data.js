// Princess Cafe & Restaurant — data for the custom Tarabeeza prototype.
// Food items and prices are copied from Princess's printed menu (Google Drive, 37 pages).
// The drinks menu wasn't in that folder, so the drinks below are placeholders with example prices.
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
      note: "بيتقدّم مع ٢ أطباق جانبية من اختيارك", sides: ["خضار سوتيه", "بطاطس بيوريه", "أرز", "فرايز"] },
    { id: "pizza", en: "Pizza", ar: "بيتزا", img: "img/pizza.jpg", station: "kitchen", sizes: ["M", "F"] },
    { id: "crepe", en: "Crepe", ar: "كريب", img: "img/crepe.jpg", station: "kitchen" },
    { id: "icecream", en: "Ice Cream", ar: "آيس كريم", img: "img/icecream.jpg", station: "bar" },
    { id: "drinks", en: "Drinks", ar: "مشروبات", img: "img/drinks.jpg", station: "bar",
      opts: ["سكر خفيف", "سكر مظبوط", "سكر زيادة", "من غير سكر"] }
  ],
  items: [
    { id: "b1", cat: "breakfast", en: "Classic Breakfast", ar: "فطار كلاسيك", price: 149, desc: "بيض من اختيارك، زبدة، مربى، سوسيس، بطاطس فارم، شاي لاتيه" },
    { id: "b2", cat: "breakfast", en: "Estebahet Princess", ar: "اصطباحة برنسيس", price: 139, desc: "بيض من اختيارك، فول من اختيارك، جبنة بالطماطم، فلافل، شاي زردة", hot: true },
    { id: "b3", cat: "breakfast", en: "Special Breakfast", ar: "فطار اسبيشيال", price: 149, desc: "بيض سكرامبل، سوسيس، توست، جبنة مقلية، جبنة بيضا، زيتون، برتقال" },
    { id: "b4", cat: "breakfast", en: "Princess Breakfast Senya", ar: "صينية فطار برنسيس", price: 230, desc: "تكفي فردين: فول، لبنة، حمص، بوريه، جبن مشكل، بابا غنوج، شكشوكة، فلافل" },
    { id: "b5", cat: "breakfast", en: "Meshaltet Meal", ar: "وجبة مشلتت", price: 230, desc: "مشلتت وسط، عسل أبيض، عسل أسود، مش، قشطة" },

    { id: "c1", cat: "chicken", en: "Chicken Grilled", ar: "تشيكن جريل", price: 321 },
    { id: "c2", cat: "chicken", en: "Chicken Panne", ar: "تشيكن بانيه", price: 330, hot: true },
    { id: "c3", cat: "chicken", en: "Chicken Fajita", ar: "تشيكن فاهيتا", price: 335 },
    { id: "c4", cat: "chicken", en: "Chicken Curry", ar: "تشيكن كاري", price: 336 },
    { id: "c5", cat: "chicken", en: "Chicken Deli", ar: "تشيكن ديلي", price: 340, desc: "صدور فراخ، ديلي صوص كريمي، شبت، طماطم شيري" },

    { id: "p1", cat: "pizza", en: "Margherita", ar: "مارجريتا", price: { M: 219, F: 300 } },
    { id: "p2", cat: "pizza", en: "Alexandrian Soujouk", ar: "سجق اسكندراني", price: { M: 232, F: 325 } },
    { id: "p3", cat: "pizza", en: "Mushroom", ar: "مشروم", price: { M: 239, F: 326 } },
    { id: "p4", cat: "pizza", en: "Pepperoni", ar: "بيبروني", price: { M: 244, F: 342 }, hot: true },
    { id: "p5", cat: "pizza", en: "Chicken Sweet Chilli", ar: "تشيكن سويت شيلي", price: { M: 260, F: 351 } },

    { id: "k1", cat: "crepe", en: "Crepe Nutella", ar: "كريب نوتيلا", price: 170 },
    { id: "k2", cat: "crepe", en: "Crepe Lotus", ar: "كريب لوتس", price: 180 },
    { id: "k3", cat: "crepe", en: "Crepe Pistachio", ar: "كريب فستق", price: 205 },
    { id: "k4", cat: "crepe", en: "Crepe Dubai Princess", ar: "كريب دبي برنسيس", price: 215, hot: true },
    { id: "k5", cat: "crepe", en: "Princess Pancake", ar: "بان كيك برنسيس", price: 199 },

    { id: "i1", cat: "icecream", en: "Ice Cream Banana Boat", ar: "آيس كريم بانانا بوت", price: 150, desc: "٣ بولة آيس كريم، صوص كراميل، موز، كريمة مخفوقة" },
    { id: "i2", cat: "icecream", en: "Ice Cream Romeo", ar: "آيس كريم روميو", price: 155, desc: "مانجا، فانيليا، فواكه، مكسرات" },
    { id: "i3", cat: "icecream", en: "Ice Cream Havana", ar: "آيس كريم هافانا", price: 165, desc: "٢ بولة من اختيارك، صوص شوكولاتة، قطع فواكه" },
    { id: "i4", cat: "icecream", en: "Ice Cream Princess", ar: "آيس كريم برنسيس", price: 185, desc: "٤ بولة من اختيارك، فواكه طازة، عسل، صوص فراولة", hot: true },
    { id: "i5", cat: "icecream", en: "Ice Fruit Salad", ar: "آيس فروت سلاد", price: 175 },

    { id: "d1", cat: "drinks", en: "Turkish Coffee", ar: "قهوة تركي", price: 65 },
    { id: "d2", cat: "drinks", en: "Cappuccino", ar: "كابتشينو", price: 95, hot: true },
    { id: "d3", cat: "drinks", en: "Spanish Latte", ar: "سبانش لاتيه", price: 120 },
    { id: "d4", cat: "drinks", en: "Green Tea Latte", ar: "جرين تي لاتيه", price: 110 },
    { id: "d5", cat: "drinks", en: "Lemon Mint", ar: "ليمون نعناع", price: 85 },
    { id: "d6", cat: "drinks", en: "Watermelon Juice", ar: "عصير بطيخ", price: 95 }
  ]
};

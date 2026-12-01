import cleanser from "@/assets/product-cleanser.jpg.asset.json";
import serum from "@/assets/product-serum.jpg.asset.json";
import moisturizer from "@/assets/product-moisturizer.jpg.asset.json";
import sunscreen from "@/assets/product-sunscreen.jpg.asset.json";

export const categories = ["Cleansers", "Serums", "Moisturisers", "Sunscreens", "Face Masks"];
export const skinTypes = ["Oily", "Dry", "Combination", "Sensitive", "Normal"];

export type Product = {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  price: number;
  originalPrice: number;
  discount: number;
  images: string[];
  skinType: string[];
  ingredients: string[];
  benefits: string[];
  rating: number;
  reviewsCount: number;
  stock: number;
  deliveryCharge?: number;
  featured: boolean;
  bestSeller: boolean;
  createdAt: string;
};

const productImages = {
  cleanser: cleanser.url,
  serum: serum.url,
  moisturizer: moisturizer.url,
  sunscreen: sunscreen.url,
};

function makeProduct(
  id: string,
  name: string,
  category: string,
  image: string,
  price: number,
  originalPrice: number,
  skinType: string[],
  ingredients: string[],
  benefits: string[],
  rating: number,
  reviewsCount: number,
  stock: number,
  featured: boolean,
  bestSeller: boolean,
  createdAt: string,
): Product {
  return {
    id,
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    category,
    description: `${name} is a gentle, thoughtfully made daily essential that leaves skin feeling calm, comfortable and beautifully balanced.`,
    price,
    originalPrice,
    discount: Math.round(((originalPrice - price) / originalPrice) * 100),
    images: [image],
    skinType,
    ingredients,
    benefits,
    rating,
    reviewsCount,
    stock,
    featured,
    bestSeller,
    createdAt,
  };
}

export const initialProducts: Product[] = [
  makeProduct("gn-001", "Cloud Cleanse Gel Wash", "Cleansers", productImages.cleanser, 649, 799, ["Oily", "Combination", "Normal"], ["Green tea", "Aloe vera", "Glycerin"], ["Lifts away daily buildup", "Leaves skin soft, never tight"], 4.8, 126, 34, true, true, "2026-10-18"),
  makeProduct("gn-002", "Dewdrop Vitamin C Serum", "Serums", productImages.serum, 1099, 1299, ["Normal", "Combination", "Dry"], ["Vitamin C", "Hyaluronic acid", "Licorice root"], ["Brightens the look of dull skin", "Adds a fresh, dewy finish"], 4.9, 218, 21, true, true, "2026-10-09"),
  makeProduct("gn-003", "Daily Comfort Cream", "Moisturisers", productImages.moisturizer, 899, 1099, ["Dry", "Sensitive", "Normal"], ["Ceramides", "Oat extract", "Squalane"], ["Supports a soft skin barrier", "Comforting all-day moisture"], 4.7, 94, 18, true, true, "2026-09-29"),
  makeProduct("gn-004", "Sun Veil SPF 50", "Sunscreens", productImages.sunscreen, 799, 999, ["Oily", "Combination", "Normal", "Sensitive"], ["Zinc oxide", "Vitamin E", "Green tea"], ["Broad-spectrum daily protection", "Lightweight, no-white-cast feel"], 4.8, 184, 42, true, true, "2026-10-22"),
  makeProduct("gn-005", "Petal Polish Enzyme Mask", "Face Masks", productImages.moisturizer, 749, 899, ["Normal", "Combination"], ["Papaya enzyme", "Rose water", "Kaolin"], ["Gently smooths rough patches", "Leaves a fresh-looking glow"], 4.6, 61, 16, false, false, "2026-09-12"),
  makeProduct("gn-006", "Melt Away Cleansing Balm", "Cleansers", productImages.cleanser, 699, 849, ["Dry", "Sensitive", "Normal"], ["Jojoba oil", "Cocoa butter", "Calendula"], ["Melts makeup and sunscreen", "Rinses clean without residue"], 4.7, 82, 13, false, true, "2026-08-24"),
  makeProduct("gn-007", "Calm Current Niacinamide", "Serums", productImages.serum, 999, 1199, ["Oily", "Combination", "Sensitive"], ["Niacinamide", "Zinc PCA", "Centella"], ["Refines the look of pores", "Helps balance excess shine"], 4.8, 153, 27, true, true, "2026-10-02"),
  makeProduct("gn-008", "Satin Skin Night Balm", "Moisturisers", productImages.moisturizer, 1199, 1499, ["Dry", "Sensitive"], ["Shea butter", "Ceramides", "Rosehip oil"], ["Nourishes overnight", "Comforts dry-feeling skin"], 4.9, 72, 9, true, false, "2026-08-18"),
  makeProduct("gn-009", "Cloudburst Hydrating Mist", "Serums", productImages.serum, 599, 749, ["Dry", "Sensitive", "Normal"], ["Rose water", "Panthenol", "Aloe vera"], ["Refreshes skin through the day", "Layers beautifully under moisturiser"], 4.5, 49, 32, false, false, "2026-07-31"),
  makeProduct("gn-010", "Soft Focus Mineral SPF 40", "Sunscreens", productImages.sunscreen, 899, 1099, ["Sensitive", "Dry", "Normal"], ["Zinc oxide", "Oat extract", "Vitamin E"], ["Gentle mineral protection", "Comfortable satin finish"], 4.6, 105, 22, true, false, "2026-09-20"),
  makeProduct("gn-011", "Green Hour Clay Cleanser", "Cleansers", productImages.cleanser, 579, 699, ["Oily", "Combination"], ["French green clay", "Neem", "Aloe vera"], ["Cleans without stripping", "Helps lift excess oil"], 4.6, 77, 8, false, false, "2026-07-12"),
  makeProduct("gn-012", "Golden Hour Radiance Drops", "Serums", productImages.serum, 1299, 1599, ["Dry", "Normal", "Combination"], ["Kakadu plum", "Vitamin C", "Squalane"], ["Boosts the look of radiance", "Softens the look of uneven tone"], 4.9, 88, 17, true, true, "2026-10-15"),
  makeProduct("gn-013", "Barrier Bloom Gel Cream", "Moisturisers", productImages.moisturizer, 849, 999, ["Oily", "Combination", "Sensitive"], ["Ceramides", "Centella", "Hyaluronic acid"], ["Weightless daily hydration", "Helps soothe stressed skin"], 4.7, 118, 25, true, true, "2026-09-07"),
  makeProduct("gn-014", "Rosewater Reset Sheet Mask", "Face Masks", productImages.moisturizer, 299, 399, ["Dry", "Sensitive", "Normal"], ["Rose water", "Hyaluronic acid", "Aloe vera"], ["A quick moisture boost", "Leaves skin feeling refreshed"], 4.5, 41, 54, false, false, "2026-06-21"),
  makeProduct("gn-015", "Milky Way Cream Cleanser", "Cleansers", productImages.cleanser, 629, 779, ["Dry", "Sensitive"], ["Oat milk", "Coconut-derived cleansers", "Panthenol"], ["A creamy, low-foam cleanse", "Comforts delicate-feeling skin"], 4.8, 69, 19, false, true, "2026-08-04"),
  makeProduct("gn-016", "Night Garden Retinol Serum", "Serums", productImages.serum, 1399, 1699, ["Normal", "Dry"], ["Encapsulated retinol", "Bakuchiol", "Squalane"], ["Smooths the look of texture", "A gentle evening ritual"], 4.7, 57, 11, false, false, "2026-07-26"),
  makeProduct("gn-017", "Sunday Slow Moisture Mask", "Face Masks", productImages.moisturizer, 799, 999, ["Dry", "Sensitive", "Normal"], ["Aloe vera", "Oat extract", "Ceramides"], ["Soothes the feeling of dryness", "Rinse-off or overnight use"], 4.8, 46, 15, false, false, "2026-09-02"),
  makeProduct("gn-018", "Petal Light Daily SPF 30", "Sunscreens", productImages.sunscreen, 749, 899, ["Oily", "Combination", "Normal"], ["Zinc oxide", "Squalane", "Green tea"], ["Easy everyday sun care", "Sits well beneath makeup"], 4.6, 91, 31, false, true, "2026-08-29"),
  makeProduct("gn-019", "Rosehip Restore Face Oil", "Moisturisers", productImages.serum, 1099, 1349, ["Dry", "Normal"], ["Rosehip oil", "Marula oil", "Vitamin E"], ["Seals in the last step of moisture", "Leaves a soft, supple feel"], 4.8, 63, 7, true, false, "2026-06-30"),
  makeProduct("gn-020", "Citrus Cloud Daily Cleanser", "Cleansers", productImages.cleanser, 549, 699, ["Oily", "Combination", "Normal"], ["Citrus water", "Green tea", "Glycerin"], ["Fresh, balanced daily cleanse", "Rinses away cleanly"], 4.5, 56, 29, false, false, "2026-07-05"),
];

export const fallbackImage = productImages.moisturizer;
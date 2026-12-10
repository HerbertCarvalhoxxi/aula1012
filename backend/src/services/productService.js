import { initialProducts } from "../data/products.js";

// Cópia em memória para manipulação durante a execução
const products = structuredClone(initialProducts);

let nextProductId =
  products.reduce((max, item) => Math.max(max, item.id), 0) + 1;

let nextEvaluationId =
  products
    .flatMap((item) => item.evaluations)
    .reduce((max, ev) => Math.max(max, ev.id), 0) + 1;

function calculateAverageRating(evaluations) {
  if (!evaluations.length) return 0;
  const total = evaluations.reduce((sum, ev) => sum + ev.score, 0);
  return Number((total / evaluations.length).toFixed(1));
}

export function listProducts({ search, category } = {}) {
  return products.filter((product) => {
    const matchesSearch = search
      ? product.name.toLowerCase().includes(search.trim().toLowerCase())
      : true;

    const matchesCategory =
      category && category !== "Todas"
        ? product.category.toLowerCase() === category.trim().toLowerCase()
        : true;

    return matchesSearch && matchesCategory;
  });
}

export function listCategories() {
  const uniqueCategories = new Set(products.map((p) => p.category));
  return Array.from(uniqueCategories).sort((a, b) => a.localeCompare(b));
}

export function findProductById(id) {
  const product = products.find((p) => p.id === Number(id));
  if (!product) return null;

  return {
    ...product,
    evaluations: [...product.evaluations].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    ),
  };
}

export function createProduct(data) {
  const newProduct = {
    id: nextProductId++,
    name: data.name.trim(),
    description: data.description.trim(),
    price: Number(data.price),
    category: data.category.trim(),
    brand: data.brand.trim(),
    image:
      data.image?.trim() ||
      `https://placehold.co/600x400/0F172A/F59E0B/png?text=${encodeURIComponent(
        data.name.trim()
      )}`,
    stock: Number(data.stock),
    rating: 0,
    evaluations: [],
    createdAt: new Date(),
  };

  products.unshift(newProduct);
  return newProduct;
}

export function updateProduct(id, data) {
  const index = products.findIndex((p) => p.id === Number(id));
  if (index === -1) return null;

  const current = products[index];

  const updated = {
    ...current,
    name: data.name !== undefined ? data.name.trim() : current.name,
    description:
      data.description !== undefined
        ? data.description.trim()
        : current.description,
    price: data.price !== undefined ? Number(data.price) : current.price,
    category:
      data.category !== undefined ? data.category.trim() : current.category,
    brand: data.brand !== undefined ? data.brand.trim() : current.brand,
    image: data.image !== undefined ? data.image.trim() : current.image,
    stock: data.stock !== undefined ? Number(data.stock) : current.stock,
  };

  products[index] = updated;
  return updated;
}

export function deleteProduct(id) {
  const index = products.findIndex((p) => p.id === Number(id));
  if (index === -1) return false;

  products.splice(index, 1);
  return true;
}

export function addEvaluation(productId, { score, comment }) {
  const product = products.find((p) => p.id === Number(productId));
  if (!product) return null;

  const newEvaluation = {
    id: nextEvaluationId++,
    score: Number(score),
    comment: comment.trim(),
    createdAt: new Date(),
  };

  product.evaluations.push(newEvaluation);
  product.rating = calculateAverageRating(product.evaluations);

  return {
    evaluation: newEvaluation,
    rating: product.rating,
    evaluations: [...product.evaluations].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    ),
  };
}
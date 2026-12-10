import * as productService from "../services/productService.js";

function validateProductPayload(body, isUpdate = false) {
  const errors = [];

  if (!isUpdate || body.name !== undefined) {
    if (!body.name || !String(body.name).trim()) {
      errors.push("O nome do produto é obrigatório.");
    }
  }

  if (!isUpdate || body.description !== undefined) {
    if (!body.description || !String(body.description).trim()) {
      errors.push("A descrição do produto é obrigatória.");
    }
  }

  if (!isUpdate || body.price !== undefined) {
    const price = Number(body.price);
    if (Number.isNaN(price) || price <= 0) {
      errors.push("O preço deve ser um número maior que zero.");
    }
  }

  if (!isUpdate || body.category !== undefined) {
    if (!body.category || !String(body.category).trim()) {
      errors.push("A categoria é obrigatória.");
    }
  }

  if (!isUpdate || body.brand !== undefined) {
    if (!body.brand || !String(body.brand).trim()) {
      errors.push("A marca é obrigatória.");
    }
  }

  if (!isUpdate || body.stock !== undefined) {
    const stock = Number(body.stock);
    if (Number.isNaN(stock) || !Number.isInteger(stock) || stock < 0) {
      errors.push("O estoque deve ser um número inteiro maior ou igual a zero.");
    }
  }

  return errors;
}

export function getProducts(req, res) {
  const { search, category } = req.query;
  const items = productService.listProducts({ search, category });
  return res.json(items);
}

export function getCategories(req, res) {
  const categories = productService.listCategories();
  return res.json(categories);
}

export function getProductById(req, res) {
  const product = productService.findProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: "Produto não encontrado." });
  }
  return res.json(product);
}

export function createProduct(req, res) {
  const errors = validateProductPayload(req.body, false);
  if (errors.length > 0) {
    return res.status(400).json({ error: errors[0], details: errors });
  }

  const created = productService.createProduct(req.body);
  return res.status(201).json(created);
}

export function updateProduct(req, res) {
  const errors = validateProductPayload(req.body, true);
  if (errors.length > 0) {
    return res.status(400).json({ error: errors[0], details: errors });
  }

  const updated = productService.updateProduct(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ error: "Produto não encontrado." });
  }

  return res.json(updated);
}

export function deleteProduct(req, res) {
  const removed = productService.deleteProduct(req.params.id);
  if (!removed) {
    return res.status(404).json({ error: "Produto não encontrado." });
  }

  return res.status(204).send();
}

export function createEvaluation(req, res) {
  const { score, comment } = req.body;
  const numericScore = Number(score);

  if (
    Number.isNaN(numericScore) ||
    !Number.isInteger(numericScore) ||
    numericScore < 1 ||
    numericScore > 5
  ) {
    return res
      .status(400)
      .json({ error: "A nota deve ser um número inteiro entre 1 e 5." });
  }

  if (!comment || !String(comment).trim()) {
    return res
      .status(400)
      .json({ error: "O comentário da avaliação é obrigatório." });
  }

  const result = productService.addEvaluation(req.params.id, {
    score: numericScore,
    comment,
  });

  if (!result) {
    return res.status(404).json({ error: "Produto não encontrado." });
  }

  return res.status(201).json(result);
}
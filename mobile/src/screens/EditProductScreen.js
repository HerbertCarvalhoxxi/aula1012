import React from "react";
import { Alert } from "react-native";
import ProductForm from "../components/ProductForm";
import { updateProduct } from "../services/api";

export default function EditProductScreen({ route, navigation }) {
  const { product } = route.params;

  const handleUpdate = async (payload) => {
    await updateProduct(product.id, payload);
    Alert.alert("Sucesso", "Produto atualizado com sucesso!", [
      { text: "OK", onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <ProductForm
      initialValues={product}
      submitLabel="Salvar Alterações"
      onSubmit={handleUpdate}
    />
  );
}
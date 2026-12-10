import React from "react";
import { Alert } from "react-native";
import ProductForm from "../components/ProductForm";
import { createProduct } from "../services/api";

export default function CreateProductScreen({ navigation }) {
  const handleCreate = async (payload) => {
    await createProduct(payload);
    Alert.alert("Sucesso", "Produto cadastrado com sucesso!", [
      { text: "OK", onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <ProductForm
      submitLabel="Cadastrar Produto"
      onSubmit={handleCreate}
    />
  );
}
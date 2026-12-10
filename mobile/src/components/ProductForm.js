import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from "react-native";

export default function ProductForm({
  initialValues = {},
  submitLabel = "Salvar Produto",
  onSubmit,
}) {
  const [name, setName] = useState(initialValues.name || "");
  const [description, setDescription] = useState(initialValues.description || "");
  const [price, setPrice] = useState(
    initialValues.price !== undefined ? String(initialValues.price) : ""
  );
  const [category, setCategory] = useState(initialValues.category || "");
  const [brand, setBrand] = useState(initialValues.brand || "");
  const [image, setImage] = useState(initialValues.image || "");
  const [stock, setStock] = useState(
    initialValues.stock !== undefined ? String(initialValues.stock) : ""
  );
  const [submitting, setSubmitting] = useState(false);

  const handleSave = async () => {
    const parsedPrice = Number(price.replace(",", "."));
    const parsedStock = Number(stock);

    if (!name.trim() || !description.trim() || !category.trim() || !brand.trim()) {
      Alert.alert("Campos obrigatórios", "Preencha nome, descrição, categoria e marca.");
      return;
    }

    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      Alert.alert("Preço inválido", "Informe um preço numérico maior que zero.");
      return;
    }

    if (
      stock.trim() === "" ||
      Number.isNaN(parsedStock) ||
      !Number.isInteger(parsedStock) ||
      parsedStock < 0
    ) {
      Alert.alert("Estoque inválido", "Informe um número inteiro maior ou igual a zero.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        price: parsedPrice,
        category: category.trim(),
        brand: brand.trim(),
        image: image.trim(),
        stock: parsedStock,
      });
    } catch (err) {
      Alert.alert("Erro", err.message || "Não foi possível salvar o produto.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {image.trim().startsWith("http") && (
          <View style={styles.previewWrapper}>
            <Image
              source={{ uri: image.trim() }}
              style={styles.previewImage}
              resizeMode="cover"
            />
          </View>
        )}

        <Text style={styles.label}>Nome *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex.: Notebook Dell Inspiron"
          placeholderTextColor="#94A3B8"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Marca *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex.: Dell"
          placeholderTextColor="#94A3B8"
          value={brand}
          onChangeText={setBrand}
        />

        <Text style={styles.label}>Categoria *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex.: Informática, Periféricos, Áudio"
          placeholderTextColor="#94A3B8"
          value={category}
          onChangeText={setCategory}
        />

        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={styles.label}>Preço (R$) *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: 3499.90"
              placeholderTextColor="#94A3B8"
              keyboardType="decimal-pad"
              value={price}
              onChangeText={setPrice}
            />
          </View>

          <View style={styles.half}>
            <Text style={styles.label}>Estoque *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: 15"
              placeholderTextColor="#94A3B8"
              keyboardType="number-pad"
              value={stock}
              onChangeText={setStock}
            />
          </View>
        </View>

        <Text style={styles.label}>URL da Imagem (opcional)</Text>
        <TextInput
          style={styles.input}
          placeholder="https://..."
          placeholderTextColor="#94A3B8"
          autoCapitalize="none"
          keyboardType="url"
          value={image}
          onChangeText={setImage}
        />

        <Text style={styles.label}>Descrição *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Descreva as especificações e diferenciais do produto..."
          placeholderTextColor="#94A3B8"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          value={description}
          onChangeText={setDescription}
        />

        <TouchableOpacity
          style={[styles.submitButton, submitting && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={submitting}
          activeOpacity={0.85}
        >
          {submitting ? (
            <ActivityIndicator color="#0F172A" />
          ) : (
            <Text style={styles.submitText}>{submitLabel}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#F8FAFC" },
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  previewWrapper: {
    height: 160,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#0F172A",
    marginBottom: 16,
  },
  previewImage: { width: "100%", height: "100%" },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#0F172A",
  },
  textArea: {
    minHeight: 100,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  half: {
    flex: 1,
  },
  submitButton: {
    marginTop: 24,
    backgroundColor: "#F59E0B",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  submitText: {
    color: "#0F172A",
    fontWeight: "800",
    fontSize: 15,
  },
});
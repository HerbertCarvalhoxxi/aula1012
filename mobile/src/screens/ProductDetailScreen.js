import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import RatingStars from "../components/RatingStars";
import { fetchProductById, deleteProduct } from "../services/api";
import { formatCurrency, formatDate } from "../utils/format";

export default function ProductDetailScreen({ route, navigation }) {
  const { productId } = route.params;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchProductById(productId);
      setProduct(data);
    } catch (err) {
      Alert.alert("Erro", err.message || "Não foi possível carregar o produto.", [
        { text: "Voltar", onPress: () => navigation.goBack() },
      ]);
    } finally {
      setLoading(false);
    }
  }, [productId, navigation]);

  useFocusEffect(
    useCallback(() => {
      loadProduct();
    }, [loadProduct])
  );

  const handleDelete = () => {
    Alert.alert(
      "Excluir produto",
      `Deseja realmente excluir "${product.name}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            setDeleting(true);
            try {
              await deleteProduct(product.id);
              navigation.goBack();
            } catch (err) {
              Alert.alert("Erro", err.message || "Falha ao excluir produto.");
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  if (loading || !product) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#F59E0B" />
      </View>
    );
  }

  const outOfStock = product.stock <= 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Image
        source={{ uri: product.image }}
        style={styles.heroImage}
        resizeMode="cover"
      />

      <View style={styles.body}>
        <View style={styles.metaRow}>
          <Text style={styles.brand}>{product.brand}</Text>
          <View style={styles.categoryPill}>
            <Text style={styles.categoryText}>{product.category}</Text>
          </View>
        </View>

        <Text style={styles.name}>{product.name}</Text>

        <View style={styles.ratingRow}>
          <RatingStars value={product.rating} size={18} />
          <Text style={styles.ratingValue}>
            {product.rating > 0 ? product.rating.toFixed(1) : "Sem avaliações"}
          </Text>
          <Text style={styles.ratingCount}>
            ({product.evaluations.length}{" "}
            {product.evaluations.length === 1 ? "avaliação" : "avaliações"})
          </Text>
        </View>

        <Text style={styles.price}>{formatCurrency(product.price)}</Text>

        <View style={[styles.stockBadge, outOfStock && styles.stockBadgeEmpty]}>
          <Ionicons
            name={outOfStock ? "close-circle" : "checkmark-circle"}
            size={16}
            color={outOfStock ? "#DC2626" : "#16A34A"}
          />
          <Text style={[styles.stockText, outOfStock && styles.stockTextEmpty]}>
            {outOfStock
              ? "Produto esgotado"
              : `${product.stock} unidades disponíveis em estoque`}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Descrição</Text>
        <Text style={styles.description}>{product.description}</Text>

        {/* Ações principais */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.evaluateButton}
            onPress={() =>
              navigation.navigate("EvaluateProduct", {
                productId: product.id,
                productName: product.name,
              })
            }
          >
            <Ionicons name="star" size={18} color="#0F172A" />
            <Text style={styles.evaluateButtonText}>Avaliar Produto</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.secondaryActions}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => navigation.navigate("EditProduct", { product })}
          >
            <Ionicons name="create-outline" size={18} color="#0F172A" />
            <Text style={styles.editButtonText}>Editar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDelete}
            disabled={deleting}
          >
            <Ionicons name="trash-outline" size={18} color="#DC2626" />
            <Text style={styles.deleteButtonText}>
              {deleting ? "Excluindo..." : "Excluir"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Avaliações */}
        <View style={styles.reviewsHeader}>
          <Text style={styles.sectionTitle}>Avaliações</Text>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("EvaluateProduct", {
                productId: product.id,
                productName: product.name,
              })
            }
          >
            <Text style={styles.seeAllLink}>Ver / Adicionar</Text>
          </TouchableOpacity>
        </View>

        {product.evaluations.length === 0 ? (
          <View style={styles.emptyReviews}>
            <Text style={styles.emptyReviewsText}>
              Nenhuma avaliação ainda. Seja o primeiro a opinar!
            </Text>
          </View>
        ) : (
          product.evaluations.map((ev) => (
            <View key={ev.id} style={styles.reviewCard}>
              <View style={styles.reviewTop}>
                <RatingStars value={ev.score} size={14} />
                <Text style={styles.reviewDate}>{formatDate(ev.createdAt)}</Text>
              </View>
              <Text style={styles.reviewComment}>{ev.comment}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  content: { paddingBottom: 32 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  heroImage: { width: "100%", height: 240, backgroundColor: "#0F172A" },
  body: { padding: 16 },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brand: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  categoryPill: {
    backgroundColor: "#E2E8F0",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  categoryText: { fontSize: 12, fontWeight: "700", color: "#334155" },
  name: { fontSize: 22, fontWeight: "800", color: "#0F172A", marginTop: 6 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 },
  ratingValue: { fontSize: 14, fontWeight: "700", color: "#0F172A" },
  ratingCount: { fontSize: 13, color: "#64748B" },
  price: { fontSize: 26, fontWeight: "900", color: "#0F172A", marginTop: 14 },
  stockBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#DCFCE7",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 10,
  },
  stockBadgeEmpty: { backgroundColor: "#FEE2E2" },
  stockText: { fontSize: 13, fontWeight: "600", color: "#15803D" },
  stockTextEmpty: { color: "#DC2626" },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 22,
    marginBottom: 8,
  },
  description: { fontSize: 14, lineHeight: 22, color: "#334155" },
  actionsRow: { marginTop: 20 },
  evaluateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#F59E0B",
    paddingVertical: 14,
    borderRadius: 12,
  },
  evaluateButtonText: { fontSize: 15, fontWeight: "800", color: "#0F172A" },
  secondaryActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 10,
  },
  editButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    paddingVertical: 12,
    borderRadius: 12,
  },
  editButtonText: { fontSize: 14, fontWeight: "700", color: "#0F172A" },
  deleteButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    paddingVertical: 12,
    borderRadius: 12,
  },
  deleteButtonText: { fontSize: 14, fontWeight: "700", color: "#DC2626" },
  reviewsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  seeAllLink: { fontSize: 13, fontWeight: "700", color: "#D97706" },
  emptyReviews: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  emptyReviewsText: { fontSize: 13, color: "#64748B", textAlign: "center" },
  reviewCard: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 10,
  },
  reviewTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  reviewDate: { fontSize: 12, color: "#94A3B8" },
  reviewComment: { fontSize: 14, color: "#334155", lineHeight: 20 },
});
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import RatingStars from "../components/RatingStars";
import { fetchProductById, createEvaluation } from "../services/api";
import { formatDate } from "../utils/format";

export default function EvaluateProductScreen({ route }) {
  const { productId, productName } = route.params;

  const [rating, setRating] = useState(0);
  const [evaluations, setEvaluations] = useState([]);
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const product = await fetchProductById(productId);
      setRating(product.rating);
      setEvaluations(product.evaluations || []);
    } catch (err) {
      Alert.alert("Erro", err.message || "Falha ao carregar avaliações.");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleSubmit = async () => {
    if (!comment.trim()) {
      Alert.alert("Comentário obrigatório", "Escreva sua opinião sobre o produto.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await createEvaluation(productId, {
        score,
        comment: comment.trim(),
      });
      setRating(result.rating);
      setEvaluations(result.evaluations);
      setComment("");
      setScore(5);
      Alert.alert("Avaliação enviada", "Obrigado por avaliar este produto!");
    } catch (err) {
      Alert.alert("Erro", err.message || "Não foi possível enviar a avaliação.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#F59E0B" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <FlatList
        data={evaluations}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            {/* Resumo da média */}
            <View style={styles.summaryCard}>
              <Text style={styles.productTitle}>{productName}</Text>
              <View style={styles.averageRow}>
                <Text style={styles.averageNumber}>
                  {rating > 0 ? rating.toFixed(1) : "—"}
                </Text>
                <View>
                  <RatingStars value={rating} size={20} />
                  <Text style={styles.totalLabel}>
                    {evaluations.length}{" "}
                    {evaluations.length === 1 ? "avaliação" : "avaliações"}
                  </Text>
                </View>
              </View>
            </View>

            {/* Formulário de nova avaliação */}
            <View style={styles.formCard}>
              <Text style={styles.sectionTitle}>Sua avaliação</Text>
              <Text style={styles.label}>Toque nas estrelas ({score}/5)</Text>
              <RatingStars
                value={score}
                size={32}
                interactive
                onChange={setScore}
              />

              <Text style={styles.label}>Comentário</Text>
              <TextInput
                style={styles.input}
                placeholder="Conte o que achou da qualidade, desempenho, entrega..."
                placeholderTextColor="#94A3B8"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                value={comment}
                onChangeText={setComment}
              />

              <TouchableOpacity
                style={[styles.submitButton, submitting && styles.disabled]}
                onPress={handleSubmit}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#0F172A" />
                ) : (
                  <Text style={styles.submitText}>Enviar Avaliação</Text>
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.listHeading}>Avaliações anteriores</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.reviewCard}>
            <View style={styles.reviewHeader}>
              <RatingStars value={item.score} size={15} />
              <Text style={styles.reviewDate}>{formatDate(item.createdAt)}</Text>
            </View>
            <Text style={styles.reviewComment}>{item.comment}</Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Ainda não há avaliações registradas para este produto.
          </Text>
        }
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#F8FAFC" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  listContent: { padding: 16, paddingBottom: 32 },
  summaryCard: {
    backgroundColor: "#0F172A",
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  productTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#F8FAFC",
    marginBottom: 10,
  },
  averageRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  averageNumber: { fontSize: 38, fontWeight: "900", color: "#F59E0B" },
  totalLabel: { fontSize: 13, color: "#94A3B8", marginTop: 4 },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 20,
  },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: "#0F172A" },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    padding: 12,
    minHeight: 88,
    fontSize: 14,
    color: "#0F172A",
  },
  submitButton: {
    marginTop: 14,
    backgroundColor: "#F59E0B",
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
  },
  disabled: { opacity: 0.7 },
  submitText: { fontSize: 14, fontWeight: "800", color: "#0F172A" },
  listHeading: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 10,
  },
  reviewCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 10,
  },
  reviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  reviewDate: { fontSize: 12, color: "#94A3B8" },
  reviewComment: { fontSize: 14, color: "#334155", lineHeight: 20 },
  emptyText: {
    textAlign: "center",
    color: "#64748B",
    fontSize: 13,
    marginTop: 8,
  },
});
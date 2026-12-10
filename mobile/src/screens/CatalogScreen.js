import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import ProductCard from "../components/ProductCard";
import { fetchProducts, fetchCategories } from "../services/api";

export default function CatalogScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(["Todas"]);
  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadCatalog = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      setError(null);

      try {
        const [productsData, categoriesData] = await Promise.all([
          fetchProducts({ search, category: selectedCategory }),
          fetchCategories(),
        ]);
        setProducts(productsData);
        setCategories(["Todas", ...categoriesData]);
      } catch (err) {
        setError(err.message || "Não foi possível conectar ao servidor.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, selectedCategory]
  );

  useFocusEffect(
    useCallback(() => {
      const timer = setTimeout(() => {
        loadCatalog();
      }, 200);

      return () => clearTimeout(timer);
    }, [loadCatalog])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadCatalog({ silent: true });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>
            Amaz<Text style={styles.logoAccent}>OFF</Text>
          </Text>
          <Text style={styles.subtitle}>Catálogo de Produtos</Text>
        </View>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate("CreateProduct")}
          activeOpacity={0.85}
        >
          <Ionicons name="add" size={20} color="#0F172A" />
          <Text style={styles.addButtonText}>Novo</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={18} color="#64748B" />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar produto por nome..."
          placeholderTextColor="#94A3B8"
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <Ionicons name="close-circle" size={18} color="#94A3B8" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.categoriesWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesList}
        >
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <TouchableOpacity
                key={category}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setSelectedCategory(category)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {category}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#F59E0B" />
          <Text style={styles.feedbackText}>Carregando catálogo...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerBox}>
          <Ionicons name="cloud-offline-outline" size={44} color="#EF4444" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => loadCatalog()}
          >
            <Text style={styles.retryButtonText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => String(item.id)}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={["#F59E0B"]}
            />
          }
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              onPress={(product) =>
                navigation.navigate("ProductDetail", { productId: product.id })
              }
            />
          )}
          ListEmptyComponent={
            <View style={styles.centerBox}>
              <Ionicons name="cube-outline" size={44} color="#94A3B8" />
              <Text style={styles.feedbackText}>
                Nenhum produto encontrado.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  header: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: { fontSize: 24, fontWeight: "900", color: "#FFFFFF", letterSpacing: -0.5 },
  logoAccent: { color: "#F59E0B" },
  subtitle: { fontSize: 12, color: "#94A3B8", marginTop: 2 },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F59E0B",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 4,
  },
  addButtonText: { color: "#0F172A", fontWeight: "800", fontSize: 13 },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginTop: 14,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: "#0F172A" },
  categoriesWrapper: { marginTop: 12, marginBottom: 8 },
  categoriesList: { paddingHorizontal: 16, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  chipActive: { backgroundColor: "#0F172A", borderColor: "#0F172A" },
  chipText: { fontSize: 13, fontWeight: "600", color: "#334155" },
  chipTextActive: { color: "#F59E0B" },
  listContent: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 24 },
  row: { gap: 12 },
  centerBox: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32 },
  feedbackText: { marginTop: 10, fontSize: 14, color: "#64748B", textAlign: "center" },
  errorText: { marginTop: 10, fontSize: 14, color: "#DC2626", textAlign: "center" },
  retryButton: {
    marginTop: 14,
    backgroundColor: "#0F172A",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryButtonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
});
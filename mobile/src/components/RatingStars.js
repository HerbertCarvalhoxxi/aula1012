import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function RatingStars({
  value = 0,
  size = 18,
  interactive = false,
  onChange,
}) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <View style={styles.row}>
      {stars.map((star) => {
        const filled = star <= Math.round(value);
        const iconName = filled ? "star" : "star-outline";

        if (!interactive) {
          return (
            <Ionicons
              key={star}
              name={iconName}
              size={size}
              color={filled ? "#F59E0B" : "#CBD5E1"}
            />
          );
        }

        return (
          <TouchableOpacity
            key={star}
            onPress={() => onChange?.(star)}
            activeOpacity={0.7}
            style={styles.touchTarget}
          >
            <Ionicons
              name={iconName}
              size={size}
              color={filled ? "#F59E0B" : "#CBD5E1"}
            />
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  touchTarget: {
    padding: 4,
  },
});
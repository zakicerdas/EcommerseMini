import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image
} from "react-native";
import { useCart } from "../../context/CartContext";
import { formatPriceUSD } from "../../utils/format";
import { useNetInfo } from "../../hooks/useNetInfo"; 
export default function CheckoutScreen() {
  const { cartItems, removeFromCart, clearCart, getTotalPrice, updateQuantity } = useCart();
  const [showSuccess, setShowSuccess] = useState(false);
  const [pollingCount, setPollingCount] = useState(0);
  const [currentTotal, setCurrentTotal] = useState(getTotalPrice());
  

  const netInfo = useNetInfo();

  const updateCartTotal = useCallback(async () => {
    try {
  
      const randomVariation = (Math.random() - 0.5) * 10; 
      const newTotal = Math.max(0, getTotalPrice() + randomVariation);
      
      setCurrentTotal(parseFloat(newTotal.toFixed(2)));
      setPollingCount(prev => prev + 1);
      
      console.log(`🔄 Cart updated: $${newTotal.toFixed(2)}`);
    } catch (error) {
      console.log('❌ Error updating cart:', error);
    }
  }, [getTotalPrice]);

  useEffect(() => {
 
    if (netInfo.type === 'cellular') {
      console.log('⏸️ Polling dihentikan: jaringan cellular');
      return;
    }


    if (!netInfo.isConnected) {
      console.log('⏸️ Polling dihentikan: offline');
      return;
    }

    const intervalId = setInterval(() => {
      updateCartTotal();
    }, 15000);

    updateCartTotal();

    return () => {
      console.log('🧹 Cleaning up polling interval');
      clearInterval(intervalId);
    };
  }, [updateCartTotal, netInfo.isConnected, netInfo.type]);

  const handlePay = () => {
    if (cartItems.length === 0) {
      Alert.alert("Error", "Your cart is empty!");
      return;
    }

    setShowSuccess(true);
    clearCart();
    
    setTimeout(() => {
      setShowSuccess(false);
    }, 3000);
  };

  const handleClearCart = () => {
    if (cartItems.length === 0) {
      Alert.alert("Info", "Your cart is already empty!");
      return;
    }

    Alert.alert(
      "Clear Cart",
      "Are you sure you want to remove all items from your cart?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Clear", style: "destructive", onPress: clearCart }
      ]
    );
  };

  if (showSuccess) {
    return (
      <View style={styles.successContainer}>
        <Text style={styles.successIcon}>🎉</Text>
        <Text style={styles.successTitle}>Pembelian Berhasil!</Text>
        <Text style={styles.successText}>Thank you for your purchase!</Text>
      </View>
    );
  }

  if (cartItems.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🛒</Text>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptyText}>
          Add some products from the home screen to see them here.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.pollingInfo}>
        <Text style={styles.pollingText}>
          📡 Polling: {pollingCount}x | {netInfo.type} | 
          {netInfo.type === 'cellular' ? ' ⏸️ Dimatikan' : ' ✅ Aktif'}
        </Text>
      </View>

      <ScrollView style={styles.scrollView}>
        {cartItems.map((item) => (
          <View key={item.product.id} style={styles.cartItem}>
            <Image
              source={{ uri: item.product.images[0] }}
              style={styles.productImage}
              resizeMode="contain"
            />
            
            <View style={styles.productInfo}>
              <Text style={styles.productTitle} numberOfLines={2}>
                {item.product.title}
              </Text>
              <Text style={styles.productPrice}>
                {formatPriceUSD(item.product.price)}
              </Text>
              
              <View style={styles.quantityContainer}>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => updateQuantity(item.product.id, item.quantity - 1)}
                >
                  <Text style={styles.quantityText}>-</Text>
                </TouchableOpacity>
                
                <Text style={styles.quantity}>{item.quantity}</Text>
                
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => updateQuantity(item.product.id, item.quantity + 1)}
                >
                  <Text style={styles.quantityText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
            
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => removeFromCart(item.product.id)}
            >
              <Text style={styles.removeText}>🗑️</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Total:</Text>
          <Text style={styles.totalPrice}>{formatPriceUSD(currentTotal)}</Text>
        </View>
        
        <View style={styles.pollingNote}>
          <Text style={styles.pollingNoteText}>
            💡 Total diperbarui otomatis setiap 15 detik {netInfo.type === 'cellular' ? '(dimatikan di jaringan seluler)' : ''}
          </Text>
        </View>
        
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, styles.clearButton]}
            onPress={handleClearCart}
          >
            <Text style={styles.clearButtonText}>Clear Cart</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.button, styles.payButton]}
            onPress={handlePay}
          >
            <Text style={styles.payButtonText}>Pay Now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  pollingInfo: {
    backgroundColor: '#e8f4fd',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#d0e8ff'
  },
  pollingText: {
    color: '#1E90FF',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '500'
  },
  pollingNote: {
    backgroundColor: '#fff3cd',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107'
  },
  pollingNoteText: {
    color: '#856404',
    fontSize: 12,
    textAlign: 'center'
  },
  scrollView: {
    flex: 1,
    padding: 15,
  },
  cartItem: {
    flexDirection: "row",
    backgroundColor: "white",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  productInfo: {
    flex: 1,
    marginLeft: 15,
  },
  productTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 5,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1E90FF",
    marginBottom: 10,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  quantityButton: {
    backgroundColor: "#f0f0f0",
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  quantityText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  quantity: {
    marginHorizontal: 15,
    fontSize: 16,
    fontWeight: "600",
  },
  removeButton: {
    padding: 5,
  },
  removeText: {
    fontSize: 18,
  },
  footer: {
    backgroundColor: "white",
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  totalContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  totalPrice: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1E90FF",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  button: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 5,
  },
  clearButton: {
    backgroundColor: "#ff6b6b",
  },
  payButton: {
    backgroundColor: "#4CAF50",
  },
  clearButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  payButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#666",
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
    textAlign: "center",
    lineHeight: 22,
  },
  successContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  successIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#4CAF50",
    marginBottom: 10,
  },
  successText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
});
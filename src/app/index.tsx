import { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Category = 'Milk' | 'Cheese' | 'Yogurt' | 'Butter' | 'Cream';

type Product = {
  id: string;
  name: string;
  detail: string;
  category: Category;
  price: number;
  emoji: string;
  color: string;
  badge?: string;
};

const categories = ['All', 'Milk', 'Cheese', 'Yogurt', 'Butter', 'Cream'] as const;

const products: Product[] = [
  {
    id: 'whole-milk',
    name: 'Whole milk',
    detail: 'Farm fresh · 1 litre',
    category: 'Milk',
    price: 68,
    emoji: '🥛',
    color: '#EAF3E6',
    badge: 'Bestseller',
  },
  {
    id: 'a2-milk',
    name: 'A2 cow milk',
    detail: 'Organic · 1 litre',
    category: 'Milk',
    price: 92,
    emoji: '🐄',
    color: '#F6EEDA',
  },
  {
    id: 'cheddar',
    name: 'Farm cheddar',
    detail: 'Aged 6 months · 200 g',
    category: 'Cheese',
    price: 185,
    emoji: '🧀',
    color: '#F8E8C9',
    badge: 'Popular',
  },
  {
    id: 'greek-yogurt',
    name: 'Greek yogurt',
    detail: 'Creamy · 400 g',
    category: 'Yogurt',
    price: 125,
    emoji: '🥣',
    color: '#E9EEF8',
  },
  {
    id: 'salted-butter',
    name: 'Salted butter',
    detail: 'Cultured · 100 g',
    category: 'Butter',
    price: 78,
    emoji: '🧈',
    color: '#F7EFCF',
  },
  {
    id: 'fresh-cream',
    name: 'Fresh cream',
    detail: 'Rich & smooth · 250 ml',
    category: 'Cream',
    price: 95,
    emoji: '🍶',
    color: '#F3EAF1',
  },
];

const formatPrice = (amount: number) => `₹${amount}`;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const isDark = useColorScheme() === 'dark';
  const palette = isDark
    ? {
        background: '#11150F',
        surface: '#1C2219',
        surfaceMuted: '#252D21',
        text: '#F4F4ED',
        muted: '#A8B09F',
        border: '#343D30',
        green: '#B9D99B',
        greenText: '#1B2A17',
        overlay: 'rgba(0, 0, 0, 0.6)',
        heroBackground: '#253623',
      }
    : {
        background: '#FBFAF6',
        surface: '#FFFFFF',
        surfaceMuted: '#F0F1E9',
        text: '#20291E',
        muted: '#778071',
        border: '#E8E9E0',
        green: '#315B35',
        greenText: '#FFFFFF',
        overlay: 'rgba(20, 28, 17, 0.48)',
        heroBackground: '#E9F0E2',
      };

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<(typeof categories)[number]>('All');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isCartOpen, setIsCartOpen] = useState(false);

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        `${product.name} ${product.detail} ${product.category}`
          .toLowerCase()
          .includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [query, selectedCategory]);

  const cartItems = useMemo(
    () =>
      products.flatMap((product) =>
        cart[product.id] ? [{ product, quantity: cart[product.id] }] : [],
      ),
    [cart],
  );
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
  const deliveryFee = subtotal === 0 || subtotal >= 400 ? 0 : 35;

  const changeQuantity = (productId: string, change: number) => {
    setCart((currentCart) => {
      const nextQuantity = (currentCart[productId] ?? 0) + change;
      const nextCart = { ...currentCart };
      if (nextQuantity <= 0) {
        delete nextCart[productId];
      } else {
        nextCart[productId] = nextQuantity;
      }
      return nextCart;
    });
  };

  const styles = createStyles(palette);

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: Math.max(insets.top, 16) + 10 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.brand}>
            <View style={styles.brandMark}>
              <Text style={styles.brandEmoji}>🥛</Text>
            </View>
            <View>
              <Text style={styles.brandName}>DAILY DAIRY</Text>
              <Text style={styles.deliveryNote}>FRESHNESS, DELIVERED</Text>
            </View>
          </View>
          <View style={styles.deliveryPill}>
            <Text style={styles.deliveryDot}>●</Text>
            <Text style={styles.deliveryPillText}>Same-day delivery</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroCopy}>
            <Text style={styles.eyebrow}>GOOD MORNING ☀️</Text>
            <Text style={styles.heroTitle}>A little more{'\n'}fresh in your day.</Text>
            <Text style={styles.heroSubtitle}>Good things from happy, local farms.</Text>
          </View>
          <Text style={styles.heroArt}>🥛</Text>
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionTitle}>The dairy aisle</Text>
            <Text style={styles.sectionSubtitle}>Fresh picks for your fridge</Text>
          </View>
          <Text style={styles.productCount}>
            {visibleProducts.length} {visibleProducts.length === 1 ? 'product' : 'products'}
          </Text>
        </View>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            accessibilityLabel="Search dairy products"
            autoCapitalize="none"
            onChangeText={setQuery}
            placeholder="Search milk, cheese, yogurt..."
            placeholderTextColor={palette.muted}
            returnKeyType="search"
            style={styles.searchInput}
            value={query}
          />
          {query.length > 0 && (
            <Pressable
              accessibilityLabel="Clear search"
              onPress={() => setQuery('')}
              style={styles.clearSearch}>
              <Text style={styles.clearSearchText}>×</Text>
            </Pressable>
          )}
        </View>

        <ScrollView
          contentContainerStyle={styles.categoryList}
          horizontal
          showsHorizontalScrollIndicator={false}>
          {categories.map((category) => {
            const selected = category === selectedCategory;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected }}
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={[styles.categoryChip, selected && styles.categoryChipSelected]}>
                <Text
                  style={[
                    styles.categoryText,
                    selected && styles.categoryTextSelected,
                  ]}>
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {visibleProducts.length > 0 ? (
          <View style={styles.productGrid}>
            {visibleProducts.map((product) => {
              const quantity = cart[product.id] ?? 0;
              return (
                <View key={product.id} style={styles.productCard}>
                  <View style={[styles.productArt, { backgroundColor: product.color }]}>
                    <Text style={styles.productEmoji}>{product.emoji}</Text>
                    {product.badge && (
                      <View style={styles.productBadge}>
                        <Text style={styles.productBadgeText}>{product.badge}</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.productInfo}>
                    <Text numberOfLines={1} style={styles.productName}>
                      {product.name}
                    </Text>
                    <Text numberOfLines={1} style={styles.productDetail}>
                      {product.detail}
                    </Text>
                    <View style={styles.productFooter}>
                      <Text style={styles.productPrice}>{formatPrice(product.price)}</Text>
                      {quantity === 0 ? (
                        <Pressable
                          accessibilityLabel={`Add ${product.name} to cart`}
                          accessibilityRole="button"
                          onPress={() => changeQuantity(product.id, 1)}
                          style={({ pressed }) => [
                            styles.addButton,
                            pressed && styles.pressed,
                          ]}>
                          <Text style={styles.addButtonText}>＋</Text>
                        </Pressable>
                      ) : (
                        <View style={styles.quantityControl}>
                          <Pressable
                            accessibilityLabel={`Remove one ${product.name}`}
                            accessibilityRole="button"
                            onPress={() => changeQuantity(product.id, -1)}
                            style={styles.quantityButton}>
                            <Text style={styles.quantityButtonText}>−</Text>
                          </Pressable>
                          <Text style={styles.quantityText}>{quantity}</Text>
                          <Pressable
                            accessibilityLabel={`Add one ${product.name}`}
                            accessibilityRole="button"
                            onPress={() => changeQuantity(product.id, 1)}
                            style={styles.quantityButton}>
                            <Text style={styles.quantityButtonText}>＋</Text>
                          </Pressable>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🧺</Text>
            <Text style={styles.emptyTitle}>No dairy found</Text>
            <Text style={styles.emptyMessage}>Try another search or category.</Text>
            <Pressable
              onPress={() => {
                setQuery('');
                setSelectedCategory('All');
              }}
              style={styles.resetButton}>
              <Text style={styles.resetButtonText}>Show all products</Text>
            </Pressable>
          </View>
        )}
        <Text style={styles.freshnessNote}>🥬  Locally sourced · Carefully packed · Always fresh</Text>
      </ScrollView>

      {itemCount > 0 && (
        <View
          style={[
            styles.cartDock,
            { paddingBottom: Math.max(insets.bottom, 14) },
          ]}>
          <View>
            <Text style={styles.cartCount}>
              {itemCount} {itemCount === 1 ? 'item' : 'items'} in your bag
            </Text>
            <Text style={styles.cartSubtotal}>{formatPrice(subtotal)}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => setIsCartOpen(true)}
            style={({ pressed }) => [
              styles.reviewButton,
              pressed && styles.pressed,
            ]}>
            <Text style={styles.reviewButtonText}>Review order  →</Text>
          </Pressable>
        </View>
      )}

      <Modal
        animationType="slide"
        onRequestClose={() => setIsCartOpen(false)}
        transparent
        visible={isCartOpen}>
        <View style={[styles.modalBackdrop, { backgroundColor: palette.overlay }]}>
          <Pressable
            accessibilityLabel="Close order summary"
            accessibilityRole="button"
            onPress={() => setIsCartOpen(false)}
            style={StyleSheet.absoluteFill}
          />
          <View
            accessibilityViewIsModal
            style={[
              styles.modalSheet,
              { paddingBottom: Math.max(insets.bottom, 20) },
            ]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeading}>
              <View>
                <Text style={styles.modalTitle}>Your bag</Text>
                <Text style={styles.modalSubtitle}>
                  {itemCount} {itemCount === 1 ? 'item' : 'items'} · Same-day delivery
                </Text>
              </View>
              <Pressable
                accessibilityLabel="Close order summary"
                onPress={() => setIsCartOpen(false)}
                style={styles.closeButton}>
                <Text style={styles.closeButtonText}>×</Text>
              </Pressable>
            </View>
            <ScrollView
              contentContainerStyle={styles.orderItems}
              showsVerticalScrollIndicator={false}>
              {cartItems.map(({ product, quantity }) => (
                <View key={product.id} style={styles.orderItem}>
                  <View style={[styles.orderItemArt, { backgroundColor: product.color }]}>
                    <Text style={styles.orderItemEmoji}>{product.emoji}</Text>
                  </View>
                  <View style={styles.orderItemInfo}>
                    <Text style={styles.orderItemName}>{product.name}</Text>
                    <Text style={styles.orderItemDetail}>
                      {quantity} × {formatPrice(product.price)}
                    </Text>
                  </View>
                  <Text style={styles.orderItemTotal}>
                    {formatPrice(product.price * quantity)}
                  </Text>
                </View>
              ))}
            </ScrollView>
            <View style={styles.summary}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>{formatPrice(subtotal)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Delivery</Text>
                <Text style={styles.summaryValue}>
                  {deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}
                </Text>
              </View>
              {deliveryFee > 0 && (
                <Text style={styles.freeDeliveryHint}>
                  Add {formatPrice(400 - subtotal)} more for free delivery
                </Text>
              )}
              <View style={[styles.summaryRow, styles.totalRow]}>
                <Text style={styles.totalLabel}>Estimated total</Text>
                <Text style={styles.totalValue}>
                  {formatPrice(subtotal + deliveryFee)}
                </Text>
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => setIsCartOpen(false)}
              style={({ pressed }) => [
                styles.doneButton,
                pressed && styles.pressed,
              ]}>
              <Text style={styles.doneButtonText}>Continue shopping</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function createStyles(palette: {
  background: string;
  surface: string;
  surfaceMuted: string;
  text: string;
  muted: string;
  border: string;
  green: string;
  greenText: string;
  overlay: string;
  heroBackground: string;
}) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: palette.background,
    },
    content: {
      alignSelf: 'center',
      width: '100%',
      maxWidth: 620,
      paddingHorizontal: 20,
      paddingBottom: 26,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 22,
    },
    brand: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    brandMark: {
      width: 40,
      height: 40,
      borderRadius: 14,
      backgroundColor: palette.surfaceMuted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    brandEmoji: {
      fontSize: 21,
    },
    brandName: {
      color: palette.text,
      fontSize: 13,
      fontWeight: '800',
      letterSpacing: 1.2,
    },
    deliveryNote: {
      marginTop: 3,
      color: palette.muted,
      fontSize: 9,
      fontWeight: '700',
      letterSpacing: 1,
    },
    deliveryPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: palette.surfaceMuted,
    },
    deliveryDot: {
      color: palette.green,
      fontSize: 9,
    },
    deliveryPillText: {
      color: palette.text,
      fontSize: 10,
      fontWeight: '600',
    },
    hero: {
      minHeight: 168,
      overflow: 'hidden',
      borderRadius: 24,
      padding: 21,
      marginBottom: 28,
      backgroundColor: palette.heroBackground,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    heroCopy: {
      flex: 1,
    },
    eyebrow: {
      color: palette.green,
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.1,
      marginBottom: 10,
    },
    heroTitle: {
      color: palette.text,
      fontSize: 25,
      lineHeight: 30,
      fontWeight: '800',
      letterSpacing: -0.5,
    },
    heroSubtitle: {
      color: palette.muted,
      fontSize: 11,
      marginTop: 9,
    },
    heroArt: {
      fontSize: 72,
      marginRight: -2,
      transform: [{ rotate: '9deg' }],
    },
    sectionHeading: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      marginBottom: 15,
    },
    sectionTitle: {
      color: palette.text,
      fontSize: 21,
      fontWeight: '800',
      letterSpacing: -0.4,
    },
    sectionSubtitle: {
      color: palette.muted,
      fontSize: 12,
      marginTop: 4,
    },
    productCount: {
      color: palette.muted,
      fontSize: 11,
      paddingBottom: 2,
    },
    searchBox: {
      height: 48,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: 14,
      backgroundColor: palette.surface,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 13,
      marginBottom: 14,
    },
    searchIcon: {
      color: palette.muted,
      fontSize: 25,
      lineHeight: 28,
      marginRight: 9,
    },
    searchInput: {
      flex: 1,
      color: palette.text,
      fontSize: 13,
      paddingVertical: 0,
    },
    clearSearch: {
      width: 28,
      height: 34,
      justifyContent: 'center',
      alignItems: 'flex-end',
    },
    clearSearchText: {
      color: palette.muted,
      fontSize: 22,
    },
    categoryList: {
      gap: 8,
      paddingBottom: 18,
    },
    categoryChip: {
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: 20,
      paddingHorizontal: 15,
      paddingVertical: 8,
      backgroundColor: palette.surface,
    },
    categoryChipSelected: {
      backgroundColor: palette.green,
      borderColor: palette.green,
    },
    categoryText: {
      color: palette.muted,
      fontSize: 12,
      fontWeight: '600',
    },
    categoryTextSelected: {
      color: palette.greenText,
    },
    productGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      rowGap: 13,
    },
    productCard: {
      width: '48.2%',
      overflow: 'hidden',
      borderRadius: 17,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surface,
    },
    productArt: {
      height: 124,
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    productEmoji: {
      fontSize: 55,
    },
    productBadge: {
      position: 'absolute',
      top: 9,
      left: 9,
      backgroundColor: palette.surface,
      borderRadius: 10,
      paddingHorizontal: 8,
      paddingVertical: 5,
    },
    productBadgeText: {
      color: palette.green,
      fontSize: 9,
      fontWeight: '700',
    },
    productInfo: {
      padding: 12,
    },
    productName: {
      color: palette.text,
      fontSize: 13,
      fontWeight: '700',
    },
    productDetail: {
      color: palette.muted,
      fontSize: 10,
      marginTop: 4,
    },
    productFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 12,
      minHeight: 30,
    },
    productPrice: {
      color: palette.text,
      fontSize: 15,
      fontWeight: '800',
    },
    addButton: {
      width: 31,
      height: 31,
      borderRadius: 11,
      backgroundColor: palette.green,
      alignItems: 'center',
      justifyContent: 'center',
    },
    addButtonText: {
      color: palette.greenText,
      fontSize: 20,
      lineHeight: 23,
      fontWeight: '600',
    },
    quantityControl: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      borderRadius: 12,
      backgroundColor: palette.surfaceMuted,
      paddingHorizontal: 5,
      height: 31,
    },
    quantityButton: {
      width: 24,
      alignItems: 'center',
    },
    quantityButtonText: {
      color: palette.green,
      fontSize: 19,
      fontWeight: '600',
    },
    quantityText: {
      color: palette.text,
      fontSize: 12,
      fontWeight: '700',
      minWidth: 10,
      textAlign: 'center',
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 46,
    },
    emptyEmoji: {
      fontSize: 38,
      marginBottom: 12,
    },
    emptyTitle: {
      color: palette.text,
      fontSize: 16,
      fontWeight: '700',
    },
    emptyMessage: {
      color: palette.muted,
      fontSize: 12,
      marginTop: 6,
    },
    resetButton: {
      marginTop: 15,
      paddingHorizontal: 15,
      paddingVertical: 9,
      backgroundColor: palette.surfaceMuted,
      borderRadius: 16,
    },
    resetButtonText: {
      color: palette.green,
      fontSize: 12,
      fontWeight: '700',
    },
    freshnessNote: {
      color: palette.muted,
      textAlign: 'center',
      fontSize: 10,
      marginTop: 23,
      marginBottom: 6,
    },
    cartDock: {
      maxWidth: 620,
      width: '100%',
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 13,
      borderTopWidth: 1,
      borderTopColor: palette.border,
      backgroundColor: palette.surface,
    },
    cartCount: {
      color: palette.muted,
      fontSize: 11,
      fontWeight: '600',
    },
    cartSubtotal: {
      color: palette.text,
      fontSize: 18,
      fontWeight: '800',
      marginTop: 2,
    },
    reviewButton: {
      borderRadius: 13,
      backgroundColor: palette.green,
      paddingHorizontal: 17,
      paddingVertical: 13,
    },
    reviewButtonText: {
      color: palette.greenText,
      fontSize: 12,
      fontWeight: '700',
    },
    pressed: {
      opacity: 0.76,
    },
    modalBackdrop: {
      flex: 1,
      justifyContent: 'flex-end',
    },
    modalSheet: {
      maxHeight: '85%',
      width: '100%',
      maxWidth: 620,
      alignSelf: 'center',
      borderTopLeftRadius: 25,
      borderTopRightRadius: 25,
      paddingTop: 10,
      paddingHorizontal: 20,
      backgroundColor: palette.background,
    },
    modalHandle: {
      alignSelf: 'center',
      width: 38,
      height: 4,
      borderRadius: 4,
      backgroundColor: palette.border,
      marginBottom: 17,
    },
    modalHeading: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 14,
    },
    modalTitle: {
      color: palette.text,
      fontSize: 22,
      fontWeight: '800',
    },
    modalSubtitle: {
      color: palette.muted,
      fontSize: 12,
      marginTop: 3,
    },
    closeButton: {
      width: 33,
      height: 33,
      borderRadius: 12,
      backgroundColor: palette.surfaceMuted,
      justifyContent: 'center',
      alignItems: 'center',
    },
    closeButtonText: {
      color: palette.text,
      fontSize: 23,
      lineHeight: 25,
    },
    orderItems: {
      paddingBottom: 8,
    },
    orderItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
    },
    orderItemArt: {
      width: 43,
      height: 43,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
    },
    orderItemEmoji: {
      fontSize: 23,
    },
    orderItemInfo: {
      flex: 1,
      marginLeft: 11,
    },
    orderItemName: {
      color: palette.text,
      fontSize: 13,
      fontWeight: '700',
    },
    orderItemDetail: {
      color: palette.muted,
      fontSize: 11,
      marginTop: 3,
    },
    orderItemTotal: {
      color: palette.text,
      fontSize: 13,
      fontWeight: '700',
    },
    summary: {
      borderTopWidth: 1,
      borderTopColor: palette.border,
      paddingTop: 13,
      marginTop: 5,
    },
    summaryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 9,
    },
    summaryLabel: {
      color: palette.muted,
      fontSize: 12,
    },
    summaryValue: {
      color: palette.text,
      fontSize: 12,
      fontWeight: '600',
    },
    freeDeliveryHint: {
      color: palette.green,
      fontSize: 10,
      marginTop: -4,
      marginBottom: 9,
    },
    totalRow: {
      borderTopWidth: 1,
      borderTopColor: palette.border,
      paddingTop: 12,
      marginTop: 1,
      marginBottom: 15,
    },
    totalLabel: {
      color: palette.text,
      fontSize: 14,
      fontWeight: '700',
    },
    totalValue: {
      color: palette.text,
      fontSize: 17,
      fontWeight: '800',
    },
    doneButton: {
      borderRadius: 14,
      backgroundColor: palette.green,
      alignItems: 'center',
      paddingVertical: 14,
    },
    doneButtonText: {
      color: palette.greenText,
      fontSize: 13,
      fontWeight: '700',
    },
  });
}

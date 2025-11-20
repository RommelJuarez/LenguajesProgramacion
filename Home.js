import React, { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  Pressable,
  Alert,
  Modal,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function Home() {
  const navigation = useNavigation();
  const [isLoading, setLoading] = useState(true);
  const [countries, setCountries] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(null);
 const [profilePhoto, setProfilePhoto] = useState(null);

  // ------------------------------
  // CARGAR FOTO DE PERFIL GUARDADA
  // ------------------------------
  useEffect(() => {
    const loadPhoto = async () => {
      const saved = await AsyncStorage.getItem("profilePhoto");
      if (saved) {
        setProfilePhoto(saved);
      }
    };

    // Se ejecuta siempre que vuelves a Home
    const unsubscribe = navigation.addListener("focus", loadPhoto);

    return unsubscribe;
  }, [navigation]);

  // ------------------------------
  // CARGAR PAÍSES
  // ------------------------------
  const getCountries = async () => {
    try {
      const response = await fetch(
        "https://restcountries.com/v3.1/all?fields=name,flags"
      );

      const json = await response.json();

      if (!Array.isArray(json)) {
        throw new Error("La API no devolvió un array");
      }

      // Ordenar por nombre
      const sorted = json.sort((a, b) =>
        a.name.common.localeCompare(b.name.common)
      );

      setCountries(sorted);
    } catch (error) {
      console.error("ERROR REAL:", error);
      Alert.alert("Error", "No se pudo cargar la información de países.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    getCountries();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    getCountries();
  }, []);

  // ------------------------------
  // ITEM DE LISTA
  // ------------------------------
  const renderItem = ({ item }) => (
    <Pressable
      style={styles.card}
      onPress={() => {
        setSelectedCountry(item);
        setModalVisible(true);
      }}
    >
      <Image source={{ uri: item.flags?.png }} style={styles.cardImage} />
      <Text style={styles.cardTitle}>{item.name?.common}</Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>

      {/* Foto del usuario */}
      {profilePhoto ? (
        <Image source={{ uri: profilePhoto }} style={styles.photo} />
      ) : (
        <Image
          source={require("./assets/mapa.jpg")}
          style={styles.photo}
        />
      )}

      <Pressable
        style={styles.changePhotoButton}
        onPress={() => navigation.navigate('EditarFoto')}
      >
        <Text style={styles.changePhotoText}>Cambiar foto de perfil</Text>
      </Pressable>

      {/* LISTA DE PAÍSES */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#ffe600" />
          <Text style={styles.loadingText}>Cargando países...</Text>
        </View>
      ) : (
        <FlatList
          data={countries}
          keyExtractor={(item, index) => item.name.common + index}
          renderItem={renderItem}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* MODAL */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedCountry && (
              <>
                <Text style={styles.modalTitle}>
                  {selectedCountry.name.common}
                </Text>

                <Image
                  source={{ uri: selectedCountry.flags.png }}
                  style={styles.modalImage}
                />

                {/* No renderizamos objetos — solo strings válidos */}
                <Text style={styles.modalText}>
                  Nombre oficial: {selectedCountry.name.official}
                </Text>

              </>
            )}

            <Pressable
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Cerrar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ------------------------------
// ESTILOS
// ------------------------------
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', paddingTop: 40 },

  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignSelf: 'center',
    marginBottom: 10,
  },

  changePhotoButton: {
    alignSelf: 'center',
    backgroundColor: '#ffe600',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 20,
  },
  changePhotoText: { fontWeight: '600', color: '#000' },

  loadingContainer: { alignItems: 'center', marginTop: 40 },
  loadingText: { color: '#fff', marginTop: 10 },

  listContent: { paddingHorizontal: 16, paddingBottom: 20 },

  /* CARD */
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ffe600',
  },
  cardImage: {
    width: 90,
    height: 55,
    marginBottom: 10,
    resizeMode: 'contain',
  },
  cardTitle: {
    color: '#ffe600',
    fontSize: 18,
    fontWeight: '700',
  },

  /* MODAL */
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#000000aa',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#111',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ffe600',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffe600',
    marginBottom: 15,
  },
  modalImage: {
    width: 120,
    height: 70,
    marginBottom: 15,
    resizeMode: 'contain',
  },
  modalText: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 6,
  },
  closeButton: {
    marginTop: 15,
    backgroundColor: '#ff3b3b',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  closeButtonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  photo: {
    width: 160,
    height: 160,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: "#ffe600",
    marginBottom: 30,
    alignSelf: "center",
  },
});

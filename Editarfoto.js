import React, { useState, useEffect } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  Vibration,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as MediaLibrary from "expo-media-library";
import { useNavigation } from "@react-navigation/native";

export default function EditarFoto() {
  const navigation = useNavigation();
  const [photoUri, setPhotoUri] = useState(null);

  // Cargar foto guardada al abrir pantalla
  useEffect(() => {
    const loadSavedPhoto = async () => {
      const savedPhoto = await AsyncStorage.getItem("profilePhoto");
      if (savedPhoto) setPhotoUri(savedPhoto);
    };
    loadSavedPhoto();

    MediaLibrary.requestPermissionsAsync();
  }, []);

  const takePhotoAndSave = async () => {
    Vibration.vibrate(100);

    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permiso requerido", "Se necesita acceso a la cámara.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled && result.assets?.length > 0) {
      const uri = result.assets[0].uri;

      setPhotoUri(uri);
      await AsyncStorage.setItem("profilePhoto", uri); // ← corregido

      try {
        const savedAsset = await MediaLibrary.createAssetAsync(uri);
        await MediaLibrary.createAlbumAsync("Mis Fotos", savedAsset, false);
        Alert.alert("Foto guardada", "La imagen ha sido guardada en la galería.");
      } catch (error) {
        Alert.alert("Error", "No se pudo guardar la imagen.");
      }
    }
  };

  const pickImageFromGallery = async () => {
    Vibration.vibrate(100);

    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permiso requerido", "Se necesita acceso a la galería.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled && result.assets?.length > 0) {
      const uri = result.assets[0].uri;

      setPhotoUri(uri);
      await AsyncStorage.setItem("profilePhoto", uri); // ← corregido
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Editar Foto de Perfil</Text>

      {photoUri ? (
        <Image source={{ uri: photoUri }} style={styles.image} />
      ) : (
        <Image
          source={require("./assets/mapa.jpg")}
          style={styles.image}
        />
      )}

      <Pressable style={styles.buttonYellow} onPress={takePhotoAndSave}>
        <Text style={styles.buttonText}>Tomar Foto</Text>
      </Pressable>

      <Pressable style={styles.buttonBlue} onPress={pickImageFromGallery}>
        <Text style={styles.buttonText}>Abrir Galería</Text>
      </Pressable>

      <Pressable
        style={styles.buttonRed}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.buttonText}>Regresar</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  title: {
    color: "#ffe600",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 40,
  },
  image: {
    width: 180,
    height: 180,
    borderRadius: 100,
    marginBottom: 50,
    borderWidth: 2,
    borderColor: "#ffe600",
  },
  buttonYellow: {
    width: 200,
    height: 50,
    backgroundColor: "#ffe600",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    marginVertical: 8,
  },
  buttonBlue: {
    width: 200,
    height: 50,
    backgroundColor: "#0974f1",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    marginVertical: 8,
  },
  buttonRed: {
    width: 200,
    height: 50,
    backgroundColor: "#ff3b3b",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    marginTop: 25,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});

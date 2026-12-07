import { useEffect, useRef, useState } from 'react';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Alert, KeyboardAvoidingView, Platform, Pressable, Text, TextInput } from 'react-native';
import { buscarTarea, crearTarea, editarTarea } from '../src/database';
import { ui } from '../src/ui';

export default function Formulario() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [titulo, setTitulo] = useState('');
  const [listo, setListo] = useState(id === undefined);
  const enCurso = useRef(false);

  useEffect(() => {
    if (id === undefined) return;
    setListo(false);
    buscarTarea(db, Number(id)).then(tarea => {
      if (!tarea) { Alert.alert('No se encontró la tarea'); return; }
      setTitulo(tarea.titulo);
      setListo(true);
    }).catch(() => Alert.alert('No se pudo cargar la tarea'));
  }, [db, id]);

  async function guardar() {
    if (!listo || enCurso.current) return;
    const texto = titulo.trim();
    if (!texto) { Alert.alert('Escribe el nombre de la tarea'); return; }
    enCurso.current = true;
    try {
      if (id === undefined) await crearTarea(db, texto);
      else await editarTarea(db, Number(id), texto);
      if (router.canGoBack()) router.back();
      else router.replace('/');
    } catch { Alert.alert('No se pudo guardar la tarea'); }
    finally { enCurso.current = false; }
  }

  return (
    <KeyboardAvoidingView style={ui.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: id === undefined ? 'Nueva tarea' : 'Editar tarea' }} />
      <Text style={ui.body}>Nombre de la tarea</Text>
      <TextInput accessibilityLabel="Nombre de la tarea" style={ui.input} value={titulo}
        onChangeText={setTitulo} editable={listo} maxLength={100} onSubmitEditing={guardar} />
      <Pressable accessibilityRole="button" style={ui.button} disabled={!listo} onPress={guardar}>
        <Text style={ui.buttonText}>Guardar</Text>
      </Pressable>
    </KeyboardAvoidingView>
  );
}

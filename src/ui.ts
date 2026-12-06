import { StyleSheet } from 'react-native';

export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F5F8FF', padding: 20, gap: 14 },
  title: { color: '#172747', fontSize: 28, fontWeight: '800' },
  body: { color: '#465675', fontSize: 16, lineHeight: 23 },
  button: { backgroundColor: '#244CB8', borderRadius: 12, padding: 13, alignItems: 'center' },
  buttonText: { color: 'white', fontSize: 16, fontWeight: '700' },
  card: { backgroundColor: 'white', borderWidth: 1, borderColor: '#D8E1F3', borderRadius: 14, padding: 14, marginBottom: 10 },
  task: { fontSize: 18, fontWeight: '700', color: '#172747' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  link: { paddingVertical: 10, paddingHorizontal: 4, minHeight: 44 },
  linkText: { color: '#244CB8', fontSize: 15, fontWeight: '700' },
  danger: { color: '#A32237' },
  input: { backgroundColor: 'white', borderColor: '#7386AF', borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 17, color: '#172747' },
  disabled: { opacity: 0.55 },
});

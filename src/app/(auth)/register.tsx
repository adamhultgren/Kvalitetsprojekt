import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { supabase } from '@/services/supabase';
import { colors } from '@/constants/colors';

export default function RegisterScreen() {
  const router = useRouter();

  const [displayName, setDisplayName] = useState('');
  const [focused, setFocused] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const validate = () => {
    if (!displayName.trim()) return 'Skriv ett visningsnamn';
    if (!email.trim()) return 'Skriv en e-postadress';
    if (!password) return 'Skriv ett lösenord';
    if (password.length < 6) return 'Lösenordet måste vara minst 6 tecken';
    return '';
  };

  const handleRegister = async () => {
    const message = validate();
    if (message) return setError(message);

    setError('');
    setInfo('');
    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password: password,
      options: { data: { display_name: displayName.trim() } },
    });

    setLoading(false);

    if (error) return setError(error.message);
    else if (data.user)
      setInfo('Kontot skapades! Kontrollera din e-post för att verifiera kontot.');

    // det går inte att logga in direkt eftersom man måste verifiera e-postadressen först
    /*if (data.session) {
      router.replace("/");
    }*/
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={styles.title}>Skapa konto</Text>

      <Text style={styles.label}>Visningsnamn</Text>
      <TextInput
        style={[styles.input, focused === 'displayName' && styles.inputFocused]}
        placeholder="Visningsnamn"
        placeholderTextColor={colors.inaktivText}
        value={displayName}
        onChangeText={setDisplayName}
        onFocus={() => setFocused('displayName')}
        onBlur={() => setFocused('')}
      />

      <Text style={styles.label}>E-post</Text>
      <TextInput
        style={[styles.input, focused === 'email' && styles.inputFocused]}
        placeholder="E-postadress"
        placeholderTextColor={colors.inaktivText}
        value={email}
        onChangeText={setEmail}
        onFocus={() => setFocused('email')}
        onBlur={() => setFocused('')}
        autoCapitalize="none"
      />

      <Text style={styles.label}>Lösenord</Text>
      <TextInput
        style={[styles.input, focused === 'password' && styles.inputFocused]}
        placeholder="Minst 6 tecken"
        placeholderTextColor={colors.inaktivText}
        value={password}
        onChangeText={setPassword}
        onFocus={() => setFocused('password')}
        onBlur={() => setFocused('')}
        secureTextEntry
      />

      {!!error && <Text style={styles.error}>{error}</Text>}
      {!!info && <Text style={styles.info}>{info}</Text>}

      <Pressable
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleRegister}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={colors.jättevit} />
        ) : (
          <Text style={styles.buttonText}>Registrera</Text>
        )}
      </Pressable>

      <Text style={styles.footer}>
        Har du redan ett konto?{' '}
        <Link href="/login" style={styles.footerLink}>
          Logga in
        </Link>
      </Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: colors.ljusbakgrund,
  },
  title: { fontSize: 30, fontWeight: '700', color: colors.supersvart, marginBottom: 12 },

  label: { fontSize: 14, fontWeight: '600', color: colors.supersvart, marginBottom: 6 },
  input: {
    height: 45,
    paddingHorizontal: 18,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: colors.jättevit,
    backgroundColor: colors.jättevit,
    fontSize: 14,
    color: colors.supersvart,
    marginBottom: 13,
  },
  inputFocused: { borderColor: colors.accentfärg },

  button: {
    height: 47,
    borderRadius: 50,
    backgroundColor: colors.accentfärg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 9,
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: colors.jättevit, fontSize: 17, fontWeight: '600' },

  error: { color: '#DC2626', marginBottom: 10 },
  info: { color: '#15803D', marginBottom: 10 },

  footer: { textAlign: 'center', color: colors.dämpadText, fontSize: 13, marginTop: 19 },
  footerLink: { color: colors.supersvart, textDecorationLine: 'underline' },
});

import { useState } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  initialPaymentState,
  confirmMobileMoneyPayment,
  createPupil,
  loadBalance,
  loadPupils,
  recordCashPayment,
  startMobileMoneyCheckout,
} from "./src/payment-flow.js";

type PaymentState = ReturnType<typeof initialPaymentState>;

const initialState: PaymentState = initialPaymentState();
const defaultApiUrl = "http://localhost:3000";

export default function App() {
  const [apiUrl, setApiUrl] = useState(defaultApiUrl);
  const [email, setEmail] = useState("");
  const [amount, setAmount] = useState("");
  const [enrollment, setEnrollment] = useState({
    name: "",
    className: "",
    guardianName: "",
    guardianPhone: "",
  });
  const [enrollmentMessage, setEnrollmentMessage] = useState("");
  const [enrollmentError, setEnrollmentError] = useState("");
  const [state, setState] = useState<PaymentState>(initialState);

  async function enrollPupil() {
    setEnrollmentMessage("");
    setEnrollmentError("");
    setState((current) => ({ ...current, status: "loading" }));
    try {
      const pupil = await createPupil(apiUrl.replace(/\/$/, ""), enrollment);
      setEnrollment({
        name: "",
        className: "",
        guardianName: "",
        guardianPhone: "",
      });
      setEnrollmentMessage(`Enrolled ${pupil.name}.`);
      await refresh(pupil.id);
    } catch (error) {
      setState((current) => ({ ...current, status: "idle" }));
      setEnrollmentError(
        error instanceof Error ? error.message : "Pupil enrollment failed.",
      );
    }
  }

  async function refresh(pupilId?: string) {
    setState((current) => ({ ...current, status: "loading", error: "" }));
    try {
      const pupils = await loadPupils(apiUrl.replace(/\/$/, ""));
      if (pupils.length === 0) {
        setState({ ...initialPaymentState(), status: "empty" });
        return;
      }
      const selectedPupilId = pupilId ?? state.selectedPupilId ?? pupils[0].id;
      const selected = pupils.find((pupil: { id: string }) => pupil.id === selectedPupilId) ?? pupils[0];
      const balance = await loadBalance(apiUrl.replace(/\/$/, ""), selected.id);
      setState((current) => ({
        ...current,
        status: "idle",
        pupils,
        selectedPupilId: selected.id,
        balance,
        error: "",
      }));
    } catch (error) {
      setState((current) => ({
        ...current,
        status: "error",
        error: error instanceof Error ? error.message : "Unable to load payment information.",
      }));
    }
  }

  async function refreshBalance() {
    if (!state.selectedPupilId) return false;
    try {
      const balance = await loadBalance(apiUrl.replace(/\/$/, ""), state.selectedPupilId);
      setState((current) => ({ ...current, balance, error: "" }));
      return true;
    } catch (error) {
      setState((current) => ({
        ...current,
        error: `Payment is confirmed, but the balance could not be refreshed: ${
          error instanceof Error ? error.message : "network error"
        }`,
      }));
      return false;
    }
  }

  async function submitCash() {
    if (!state.selectedPupilId || !amount) return;
    const requestId = state.requestId.startsWith("cash-")
      ? state.requestId
      : `cash-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setState((current) => ({ ...current, status: "loading", error: "", requestId }));
    try {
      await recordCashPayment(apiUrl.replace(/\/$/, ""), {
        pupilId: state.selectedPupilId,
        amount: Number(amount),
        method: "cash",
        requestId,
      });
      setState((current) => ({ ...current, status: "success", requestId: "" }));
      await refreshBalance();
    } catch (error) {
      setState((current) => ({
        ...current,
        status: "error",
        error: error instanceof Error ? error.message : "Payment could not be recorded.",
      }));
    }
  }

  async function submitMobileMoney() {
    if (!state.selectedPupilId || !amount || !email) return;
    const requestId = state.requestId.startsWith("mobile-")
      ? state.requestId
      : `mobile-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setState((current) => ({ ...current, status: "loading", error: "", requestId }));
    try {
      const checkout = await startMobileMoneyCheckout(apiUrl.replace(/\/$/, ""), {
        pupilId: state.selectedPupilId,
        amount: Number(amount),
        email,
        requestId,
      });
      await Linking.openURL(checkout.checkoutUrl);
      setState((current) => ({
        ...current,
        status: "awaiting_payment",
        checkoutUrl: checkout.checkoutUrl,
        requestId: checkout.requestId,
        transactionId: "",
      }));
    } catch (error) {
      setState((current) => ({
        ...current,
        status: "error",
        error: error instanceof Error ? error.message : "Could not open the payment provider.",
      }));
    }
  }

  async function verifyMobileMoney() {
    if (!state.requestId || !state.transactionId) return;
    setState((current) => ({ ...current, status: "loading", error: "" }));
    try {
      await confirmMobileMoneyPayment(
        apiUrl.replace(/\/$/, ""),
        { requestId: state.requestId, transactionId: state.transactionId },
        () =>
          setState((current) => ({
            ...current,
            status: "success",
            checkoutUrl: "",
            requestId: "",
            transactionId: "",
          })),
      );
      await refreshBalance();
    } catch (error) {
      setState((current) => ({
        ...current,
        status: "error",
        error: error instanceof Error ? error.message : "Payment verification failed.",
      }));
    }
  }

  function retry() {
    if (state.requestId.startsWith("mobile-") && state.transactionId) {
      void verifyMobileMoney();
    } else if (state.requestId.startsWith("mobile-")) {
      void submitMobileMoney();
    } else if (state.requestId.startsWith("cash-")) {
      void submitCash();
    } else {
      void refresh();
    }
  }

  const busy = state.status === "loading";
  const selectedPupil = state.pupils.find(
    (pupil: { id: string; name: string }) => pupil.id === state.selectedPupilId,
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <StatusBar style="dark" />
      <Text style={styles.title}>NafaSchool</Text>
      <Text style={styles.subtitle}>Record a payment and confirm the current balance.</Text>

      <Text style={styles.label}>API address</Text>
      <TextInput
        accessibilityLabel="API address"
        autoCapitalize="none"
        onChangeText={setApiUrl}
        style={styles.input}
        value={apiUrl}
      />
      <Button disabled={busy} label="Load pupils / retry" onPress={() => void refresh()} />

      {busy && (
        <View accessibilityRole="progressbar" style={styles.statusRow}>
          <View style={styles.loadingSpinner} />
          <Text style={styles.statusText}>Loading. Payment is not yet confirmed.</Text>
        </View>
      )}
      {state.status === "empty" && (
        <Text accessibilityRole="alert" style={styles.message}>
          No pupils are registered yet. Enroll the first pupil using the form below.
        </Text>
      )}
      {state.status === "error" && (
        <View accessibilityRole="alert" style={styles.errorBox}>
          <Text style={styles.error}>{state.error}</Text>
          <Button disabled={busy} label="Retry" onPress={retry} />
        </View>
      )}
      {enrollmentMessage !== "" && (
        <Text accessibilityRole="status" style={styles.success}>
          {enrollmentMessage}
        </Text>
      )}
      {enrollmentError !== "" && (
        <Text accessibilityRole="alert" style={styles.error}>
          {enrollmentError}
        </Text>
      )}
      {state.status === "success" && (
        <Text accessibilityRole="status" style={styles.success}>
          Payment confirmed by the server.
        </Text>
      )}
      {state.status === "success" && state.error !== "" && (
        <Text accessibilityRole="alert" style={styles.error}>
          {state.error}
        </Text>
      )}

      {state.pupils.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.label}>Pupil</Text>
          <View style={styles.pupilList}>
            {state.pupils.map((pupil: { id: string; name: string }) => (
              <Pressable
                accessibilityRole="button"
                disabled={Boolean(state.requestId)}
                key={pupil.id}
                onPress={() => void refresh(pupil.id)}
                style={[styles.pupil, state.selectedPupilId === pupil.id && styles.selectedPupil]}
              >
                <Text>{pupil.name}</Text>
              </Pressable>
            ))}
          </View>
          {selectedPupil && (
            <View style={styles.balance}>
              <Text style={styles.balanceTitle}>{selectedPupil.name} ? current term</Text>
              <Text>Fee: {state.balance?.fee?.toLocaleString()} XOF</Text>
              <Text>Paid: {state.balance?.totalPaid?.toLocaleString()} XOF</Text>
              <Text style={styles.outstanding}>
                Outstanding: {state.balance?.outstandingBalance?.toLocaleString()} XOF
              </Text>
            </View>
          )}

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Enroll pupil</Text>
            <TextInput
              accessibilityLabel="Pupil name"
              editable={!busy}
              onChangeText={(name) => setEnrollment((current) => ({ ...current, name }))}
              placeholder="Pupil name"
              style={styles.input}
              value={enrollment.name}
            />
            <TextInput
              accessibilityLabel="Class"
              editable={!busy}
              onChangeText={(className) =>
                setEnrollment((current) => ({ ...current, className }))
              }
              placeholder="Class"
              style={styles.input}
              value={enrollment.className}
            />
            <TextInput
              accessibilityLabel="Guardian name"
              editable={!busy}
              onChangeText={(guardianName) =>
                setEnrollment((current) => ({ ...current, guardianName }))
              }
              placeholder="Guardian name"
              style={styles.input}
              value={enrollment.guardianName}
            />
            <TextInput
              accessibilityLabel="Guardian phone"
              editable={!busy}
              keyboardType="phone-pad"
              onChangeText={(guardianPhone) =>
                setEnrollment((current) => ({ ...current, guardianPhone }))
              }
              placeholder="Guardian phone"
              style={styles.input}
              value={enrollment.guardianPhone}
            />
            <Button
              disabled={
                busy ||
                !enrollment.name.trim() ||
                !enrollment.className.trim() ||
                !enrollment.guardianName.trim() ||
                !enrollment.guardianPhone.trim()
              }
              label="Enroll pupil"
              onPress={() => void enrollPupil()}
            />
          </View>

          <Text style={styles.label}>Payment amount (XOF)</Text>
          <TextInput
            accessibilityLabel="Payment amount (XOF)"
            editable={!state.requestId}
            keyboardType="number-pad"
            onChangeText={setAmount}
            style={styles.input}
            value={amount}
          />
          <Text style={styles.label}>Email for Flutterwave checkout</Text>
          <TextInput
            accessibilityLabel="Email for Flutterwave checkout"
            autoCapitalize="none"
            editable={!state.requestId}
            keyboardType="email-address"
            onChangeText={setEmail}
            style={styles.input}
            value={email}
          />
          <Button
            disabled={busy || !amount || state.requestId.startsWith("mobile-")}
            label="Record cash payment"
            onPress={() => void submitCash()}
          />
          <Button
            disabled={
              busy ||
              state.status === "awaiting_payment" ||
              Boolean(state.transactionId) ||
              !amount ||
              !email
            }
            label="Pay by mobile money"
            onPress={() => void submitMobileMoney()}
          />

          {(state.status === "awaiting_payment" || Boolean(state.transactionId)) && (
            <View style={styles.pendingBox}>
              <Text style={styles.statusText}>
                Checkout opened. Return here after paying, then enter the Flutterwave transaction ID.
                This payment is not recorded or shown as paid until the server verifies it.
              </Text>
              <TextInput
                accessibilityLabel="Flutterwave transaction ID"
                autoCapitalize="none"
                onChangeText={(transactionId) =>
                  setState((current) => ({ ...current, transactionId }))
                }
                placeholder="Transaction ID"
                style={styles.input}
                value={state.transactionId}
              />
              <Button
                disabled={!state.transactionId}
                label="Verify and record"
                onPress={() => void verifyMobileMoney()}
              />
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}

function Button({
  disabled,
  label,
  onPress,
}: {
  disabled: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, disabled && styles.disabledButton]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: "#f6f7f3", padding: 20, paddingTop: 44 },
  title: { color: "#143d32", fontSize: 28, fontWeight: "700" },
  subtitle: { color: "#4c5c55", marginBottom: 20, marginTop: 6 },
  card: { backgroundColor: "#fff", borderRadius: 12, marginTop: 20, padding: 16 },
  label: { color: "#263b34", fontWeight: "600", marginBottom: 6, marginTop: 12 },
  sectionTitle: { color: "#143d32", fontSize: 18, fontWeight: "700", marginBottom: 4 },
  input: { backgroundColor: "#fff", borderColor: "#cbd5cf", borderRadius: 8, borderWidth: 1, padding: 12 },
  button: { alignItems: "center", backgroundColor: "#176b50", borderRadius: 8, marginTop: 10, padding: 13 },
  disabledButton: { backgroundColor: "#8da69a" },
  buttonText: { color: "#fff", fontWeight: "700" },
  statusRow: { alignItems: "center", flexDirection: "row", gap: 10, marginTop: 16 },
  loadingSpinner: {
    borderColor: "#176b50",
    borderRadius: 9,
    borderRightColor: "transparent",
    borderWidth: 3,
    height: 18,
    width: 18,
  },
  statusText: { color: "#394c43", lineHeight: 21, marginTop: 8 },
  message: { color: "#394c43", lineHeight: 22, marginTop: 18 },
  errorBox: { backgroundColor: "#fff1ee", borderRadius: 8, marginTop: 16, padding: 12 },
  error: { color: "#8e281e", marginBottom: 4 },
  success: { color: "#176b50", fontWeight: "700", marginTop: 16 },
  pupilList: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pupil: { borderColor: "#cbd5cf", borderRadius: 18, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8 },
  selectedPupil: { backgroundColor: "#dceee5", borderColor: "#176b50" },
  balance: { backgroundColor: "#f3f7f4", borderRadius: 8, marginVertical: 14, padding: 12 },
  balanceTitle: { color: "#143d32", fontWeight: "700", marginBottom: 8 },
  outstanding: { color: "#143d32", fontSize: 17, fontWeight: "700", marginTop: 4 },
  pendingBox: { backgroundColor: "#f3f7f4", borderRadius: 8, marginTop: 16, padding: 12 },
});

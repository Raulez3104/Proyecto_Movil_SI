import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Animated,
  ActivityIndicator,
  Dimensions,
  Platform,
  StatusBar,
  KeyboardAvoidingView,
} from 'react-native';

const { width } = Dimensions.get('window');

// ── Types ───────────────────────────────────────────────────
interface AnalysisResult {
  riesgo: 'seguro' | 'bajo' | 'medio' | 'alto';
  puntuacion: number;
  resumen: string;
  razones: string[];
  recomendacion: string;
}

// ── Config ──────────────────────────────────────────────────
const API_URL = 'http://192.168.0.19:3000/api/analyze';

// ── Risk Config ─────────────────────────────────────────────
const RISK_CONFIG = {
  seguro: {
    label: 'SEGURO',
    color: '#00E5A0',
    bgColor: 'rgba(0, 229, 160, 0.08)',
    borderColor: 'rgba(0, 229, 160, 0.3)',
    icon: '✓',
    scanColor: '#00E5A0',
  },
  bajo: {
    label: 'RIESGO BAJO',
    color: '#7FD4FF',
    bgColor: 'rgba(127, 212, 255, 0.08)',
    borderColor: 'rgba(127, 212, 255, 0.3)',
    icon: '◈',
    scanColor: '#7FD4FF',
  },
  medio: {
    label: 'RIESGO MEDIO',
    color: '#FFB443',
    bgColor: 'rgba(255, 180, 67, 0.08)',
    borderColor: 'rgba(255, 180, 67, 0.3)',
    icon: '⚠',
    scanColor: '#FFB443',
  },
  alto: {
    label: 'RIESGO ALTO',
    color: '#FF4D6A',
    bgColor: 'rgba(255, 77, 106, 0.08)',
    borderColor: 'rgba(255, 77, 106, 0.3)',
    icon: '✕',
    scanColor: '#FF4D6A',
  },
};

// ── Dot Grid Background ─────────────────────────────────────
const DotGrid = () => {
  const dots = [];
  const cols = 12;
  const rows = 20;
  for (let i = 0; i < cols * rows; i++) {
    dots.push(
      <View
        key={i}
        style={{
          width: 1.5,
          height: 1.5,
          borderRadius: 1,
          backgroundColor: 'rgba(255,255,255,0.06)',
          margin: (width / cols - 1.5) / 2,
        }}
      />
    );
  }
  return (
    <View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        flexDirection: 'row',
        flexWrap: 'wrap',
        overflow: 'hidden',
      }}
      pointerEvents="none"
    >
      {dots}
    </View>
  );
};

// ── Scan Line Component ─────────────────────────────────────
const ScanLine = ({ color, active }: { color: string; active: boolean }) => {
  const anim = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (active) {
      opacity.setValue(1);
      anim.setValue(0);
      Animated.loop(
        Animated.timing(anim, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        })
      ).start();
    } else {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [active]);

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 120],
  });

  return (
    <Animated.View
      style={[
        styles.scanLine,
        {
          backgroundColor: color,
          transform: [{ translateY }],
          opacity,
          shadowColor: color,
        },
      ]}
    />
  );
};

// ── Score Ring ──────────────────────────────────────────────
const ScoreRing = ({ score, color }: { score: number; color: string }) => {
  const animScore = useRef(new Animated.Value(0)).current;
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    animScore.setValue(0);
    Animated.timing(animScore, {
      toValue: score,
      duration: 1200,
      useNativeDriver: false,
    }).start();
    const listener = animScore.addListener(({ value }) => {
      setDisplayScore(Math.round(value));
    });
    return () => animScore.removeListener(listener);
  }, [score]);

  return (
    <View style={styles.scoreRingContainer}>
      <View style={[styles.scoreRingOuter, { borderColor: `${color}30` }]}>
        <View style={[styles.scoreRingMiddle, { borderColor: `${color}60` }]}>
          <View style={[styles.scoreRingInner, { borderColor: color, shadowColor: color }]}>
            <Text style={[styles.scoreNumber, { color }]}>{displayScore}</Text>
            <Text style={[styles.scoreLabel, { color: `${color}90` }]}>/100</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

// ── Main Screen ─────────────────────────────────────────────
const InicioAppScreen = () => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState('');

  const headerAnim = useRef(new Animated.Value(0)).current;
  const inputAnim = useRef(new Animated.Value(0)).current;
  const resultAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(150, [
      Animated.spring(headerAnim, { toValue: 1, useNativeDriver: true, tension: 60 }),
      Animated.spring(inputAnim, { toValue: 1, useNativeDriver: true, tension: 60 }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.04, duration: 1600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1600, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 2000, useNativeDriver: false }),
        Animated.timing(glowAnim, { toValue: 0, duration: 2000, useNativeDriver: false }),
      ])
    ).start();
  }, []);

  const handleAnalyze = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setResult(null);
    setError('');
    resultAnim.setValue(0);

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });
      if (!res.ok) throw new Error('Error del servidor');
      const data: AnalysisResult = await res.json();
      setResult(data);
      Animated.spring(resultAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
        friction: 8,
      }).start();
    } catch (e) {
      setError('No se pudo conectar con el servidor. Verifica que el backend esté activo.');
    } finally {
      setLoading(false);
    }
  };

  const cfg = result ? RISK_CONFIG[result.riesgo] : null;

  const borderGlow = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(99,102,241,0.3)', 'rgba(139,92,246,0.6)'],
  });

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#080C14" />
      <DotGrid />

      {/* Ambient Glow */}
      <View style={styles.ambientTop} pointerEvents="none" />
      <View style={styles.ambientBottom} pointerEvents="none" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Header ── */}
          <Animated.View
            style={[
              styles.header,
              {
                opacity: headerAnim,
                transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }],
              },
            ]}
          >
            <View style={styles.logoRow}>
              <Animated.View style={[styles.shieldWrap, { transform: [{ scale: pulseAnim }] }]}>
                <Text style={styles.shieldIcon}>⬡</Text>
                <Text style={styles.shieldInner}>✓</Text>
              </Animated.View>
              <View>
                <Text style={styles.appName}>TVU</Text>
                <Text style={styles.appTagline}>Trust Verification Unit</Text>
              </View>
            </View>
            <View style={styles.headerDivider} />
            <Text style={styles.headerDesc}>
              Analizamos la estructura de cualquier enlace y detectamos señales de phishing o fraude en tiempo real.
            </Text>
          </Animated.View>

          {/* ── Input Area ── */}
          <Animated.View
            style={[
              styles.inputSection,
              {
                opacity: inputAnim,
                transform: [{ translateY: inputAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
              },
            ]}
          >
            <Text style={styles.inputLabel}>ENLACE A VERIFICAR</Text>
            <Animated.View style={[styles.inputWrapper, { borderColor: borderGlow }]}>
              <View style={styles.inputIconWrap}>
                <Text style={styles.inputIcon}>⬡</Text>
              </View>
              <TextInput
                style={styles.textInput}
                value={url}
                onChangeText={setUrl}
                placeholder="https://ejemplo.com/ruta"
                placeholderTextColor="rgba(255,255,255,0.18)"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                selectionColor="#8B5CF6"
              />
              {url.length > 0 && (
                <TouchableOpacity onPress={() => setUrl('')} style={styles.clearBtn}>
                  <Text style={styles.clearIcon}>✕</Text>
                </TouchableOpacity>
              )}
            </Animated.View>

            {/* Scan button */}
            <TouchableOpacity
              style={[styles.analyzeBtn, loading && styles.analyzeBtnActive]}
              onPress={handleAnalyze}
              activeOpacity={0.8}
              disabled={loading || !url.trim()}
            >
              <View style={styles.analyzeBtnInner}>
                <View style={styles.scanBoxWrap}>
                  <View style={styles.scanBox}>
                    <ScanLine color="#fff" active={loading} />
                  </View>
                </View>
                {loading ? (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator color="#fff" size="small" />
                    <Text style={styles.analyzeBtnText}>ANALIZANDO...</Text>
                  </View>
                ) : (
                  <Text style={styles.analyzeBtnText}>ANALIZAR ENLACE</Text>
                )}
              </View>
              <View style={styles.btnGlowBar} />
            </TouchableOpacity>

            {error ? (
              <View style={styles.errorCard}>
                <Text style={styles.errorIcon}>⚠</Text>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}
          </Animated.View>

          {/* ── Result ── */}
          {result && cfg && (
            <Animated.View
              style={[
                styles.resultSection,
                {
                  opacity: resultAnim,
                  transform: [{ translateY: resultAnim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }],
                },
              ]}
            >
              {/* Score Card */}
              <View style={[styles.scoreCard, { borderColor: cfg.borderColor, backgroundColor: cfg.bgColor }]}>
                <View style={styles.scoreTitleRow}>
                  <View style={[styles.riskBadge, { backgroundColor: `${cfg.color}20`, borderColor: `${cfg.color}50` }]}>
                    <Text style={[styles.riskIcon, { color: cfg.color }]}>{cfg.icon}</Text>
                    <Text style={[styles.riskLabel, { color: cfg.color }]}>{cfg.label}</Text>
                  </View>
                  <View style={styles.scoreMeta}>
                    <Text style={styles.scoreMetaLabel}>PUNTUACIÓN</Text>
                  </View>
                </View>

                <View style={styles.scoreBodyRow}>
                  <View style={styles.scoreLeft}>
                    <Text style={styles.resumenText}>{result.resumen}</Text>
                  </View>
                  <ScoreRing score={result.puntuacion} color={cfg.color} />
                </View>

                {/* Glow line */}
                <View style={[styles.scoreGlowLine, { backgroundColor: cfg.color, shadowColor: cfg.color }]} />
              </View>

              {/* Reasons */}
              <View style={styles.reasonsSection}>
                <View style={styles.sectionHeaderRow}>
                  <View style={[styles.sectionDot, { backgroundColor: '#6366F1' }]} />
                  <Text style={styles.sectionTitle}>SEÑALES DETECTADAS</Text>
                  <View style={styles.sectionLine} />
                </View>
                {result.razones.map((razon, i) => (
                  <View key={i} style={styles.reasonItem}>
                    <View style={[styles.reasonDot, { backgroundColor: cfg.color }]} />
                    <Text style={styles.reasonText}>{razon}</Text>
                  </View>
                ))}
              </View>

              {/* Recommendation */}
              <View style={[styles.recomCard, { borderColor: cfg.borderColor }]}>
                <View style={styles.recomHeaderRow}>
                  <View style={[styles.recomIcon, { backgroundColor: `${cfg.color}20` }]}>
                    <Text style={{ color: cfg.color, fontSize: 14 }}>◈</Text>
                  </View>
                  <Text style={styles.recomTitle}>RECOMENDACIÓN</Text>
                </View>
                <Text style={styles.recomText}>{result.recomendacion}</Text>
              </View>

              {/* Analyzed URL */}
              <View style={styles.urlCard}>
                <Text style={styles.urlCardLabel}>ENLACE ANALIZADO</Text>
                <Text style={styles.urlCardText} numberOfLines={2}>{url}</Text>
              </View>
            </Animated.View>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default InicioAppScreen;

// ── Styles ───────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#080C14',
  },
  ambientTop: {
    position: 'absolute',
    top: -80,
    left: width * 0.1,
    width: width * 0.8,
    height: 200,
    borderRadius: 200,
    backgroundColor: 'rgba(99, 102, 241, 0.08)',
  },
  ambientBottom: {
    position: 'absolute',
    bottom: -60,
    left: width * 0.2,
    width: width * 0.6,
    height: 150,
    borderRadius: 150,
    backgroundColor: 'rgba(139, 92, 246, 0.06)',
  },
  scroll: {
    paddingTop: 60,
    paddingHorizontal: 20,
  },

  // Header
  header: {
    marginBottom: 32,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
  },
  shieldWrap: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  shieldIcon: {
    fontSize: 52,
    color: '#6366F1',
    lineHeight: 56,
    position: 'absolute',
  },
  shieldInner: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '700',
    zIndex: 1,
  },
  appName: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 6,
    fontVariant: ['tabular-nums'],
  },
  appTagline: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.35)',
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    marginTop: 1,
  },
  headerDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginBottom: 12,
  },
  headerDesc: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.45)',
    lineHeight: 20,
    letterSpacing: 0.3,
  },

  // Input
  inputSection: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.35)',
    letterSpacing: 2.5,
    marginBottom: 10,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
    marginBottom: 14,
    overflow: 'hidden',
  },
  inputIconWrap: {
    paddingHorizontal: 14,
    paddingVertical: 16,
  },
  inputIcon: {
    fontSize: 16,
    color: 'rgba(99,102,241,0.7)',
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: '#E8EAFF',
    paddingVertical: 16,
    paddingRight: 10,
    letterSpacing: 0.3,
  },
  clearBtn: {
    paddingHorizontal: 14,
    paddingVertical: 16,
  },
  clearIcon: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.3)',
  },

  // Analyze Button
  analyzeBtn: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#1E1B4B',
    borderWidth: 1,
    borderColor: 'rgba(99,102,241,0.4)',
    position: 'relative',
  },
  analyzeBtnActive: {
    borderColor: 'rgba(99,102,241,0.7)',
  },
  analyzeBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 12,
  },
  analyzeBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 3,
  },
  scanBoxWrap: {
    width: 24,
    height: 24,
    overflow: 'hidden',
    position: 'relative',
  },
  scanBox: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    shadowOpacity: 0.9,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  btnGlowBar: {
    height: 2,
    backgroundColor: 'rgba(99,102,241,0.5)',
    marginHorizontal: 20,
    marginBottom: 1,
    borderRadius: 1,
  },

  // Error
  errorCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: 'rgba(255,77,106,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,77,106,0.25)',
    borderRadius: 10,
    padding: 14,
    marginTop: 10,
  },
  errorIcon: {
    fontSize: 14,
    color: '#FF4D6A',
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: 'rgba(255,180,180,0.8)',
    lineHeight: 20,
  },

  // Result
  resultSection: {
    gap: 14,
  },
  scoreCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  scoreTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  riskBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  riskIcon: {
    fontSize: 14,
    fontWeight: '700',
  },
  riskLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  scoreMeta: {
    alignItems: 'flex-end',
  },
  scoreMetaLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.25)',
    letterSpacing: 2,
  },
  scoreBodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  scoreLeft: {
    flex: 1,
  },
  resumenText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.75)',
    lineHeight: 22,
    letterSpacing: 0.2,
  },
  scoreGlowLine: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    opacity: 0.6,
    shadowOpacity: 1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },

  // Score Ring
  scoreRingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreRingOuter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreRingMiddle: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreRingInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.5,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  scoreNumber: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -1,
  },
  scoreLabel: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginTop: -2,
  },

  // Reasons
  reasonsSection: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    padding: 16,
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  sectionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  sectionTitle: {
    fontSize: 9,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.3)',
    letterSpacing: 2.5,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  reasonDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 7,
    flexShrink: 0,
  },
  reasonText: {
    flex: 1,
    fontSize: 13,
    color: 'rgba(255,255,255,0.65)',
    lineHeight: 20,
    letterSpacing: 0.2,
  },

  // Recommendation
  recomCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.02)',
    gap: 10,
  },
  recomHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  recomIcon: {
    width: 28,
    height: 28,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recomTitle: {
    fontSize: 9,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.3)',
    letterSpacing: 2.5,
  },
  recomText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    lineHeight: 20,
    letterSpacing: 0.2,
  },

  // URL Card
  urlCard: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    borderRadius: 10,
    padding: 14,
    gap: 6,
  },
  urlCardLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.2)',
    letterSpacing: 2.5,
  },
  urlCardText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 0.2,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },
});
"use client";

import React, { Component, Suspense, useEffect, useState } from "react";
import { useGLTF } from "@react-three/drei";
import { assetUrl } from "@/lib/assetUrl";
import { useGameStore } from "@/store/gameStore";

interface AssetEntry {
  url: string | null;
  scale?: number;
  yOffset?: number;
}

interface AssetManifest {
  assets: Record<string, AssetEntry>;
}

let manifestPromise: Promise<AssetManifest | null> | null = null;

function fetchAssetManifest(): Promise<AssetManifest | null> {
  if (!manifestPromise) {
    manifestPromise = fetch(assetUrl("/models/manifest.json"))
      .then((res) => (res.ok ? (res.json() as Promise<AssetManifest>) : null))
      .catch(() => null);
  }
  return manifestPromise;
}

function LoadedGlb({
  url,
  scale = 1,
  yOffset = 0,
}: {
  url: string;
  scale?: number;
  yOffset?: number;
}) {
  const gltf = useGLTF(url);
  return (
    <primitive
      object={gltf.scene.clone()}
      scale={scale}
      position={[0, yOffset, 0]}
    />
  );
}

class GlbErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Supports both static manifest GLB URLs (public/models/manifest.json)
 * and runtime in-browser user-uploaded .glb character files.
 */
export function OptionalGlbModel({
  assetKey,
  fallback,
}: {
  assetKey: string;
  fallback: React.ReactNode;
}) {
  const runtimeUrl = useGameStore((s) => s.customGlbUrls[assetKey] ?? null);
  const [entry, setEntry] = useState<AssetEntry | null>(null);

  useEffect(() => {
    let mounted = true;
    void fetchAssetManifest().then((manifest) => {
      if (!mounted || !manifest) return;
      const found = manifest.assets?.[assetKey];
      if (found?.url) {
        setEntry(found);
      }
    });
    return () => {
      mounted = false;
    };
  }, [assetKey]);

  const activeUrl = runtimeUrl ?? entry?.url ?? null;
  if (!activeUrl) {
    return <>{fallback}</>;
  }

  return (
    <GlbErrorBoundary key={activeUrl} fallback={fallback}>
      <Suspense fallback={fallback}>
        <LoadedGlb
          url={activeUrl}
          scale={entry?.scale ?? 1}
          yOffset={entry?.yOffset ?? 0}
        />
      </Suspense>
    </GlbErrorBoundary>
  );
}

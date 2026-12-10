"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  AlertCircle,
  Coffee,
  MapPin,
  Image as ImageIcon,
  Star,
  Wifi,
  Navigation,
  Loader2,
} from "lucide-react";
import { addCoffeeShopAction, type AddShopState } from "@/app/directory/add/actions";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const initialState: AddShopState = {};

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  icon: React.ReactNode;
  hint?: string;
  children: React.ReactNode;
};

function Field({ id, label, error, required, icon, hint, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="flex items-center gap-2 text-sm font-semibold text-espresso"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-crema/30 text-[#8e5c2a]">
          {icon}
        </span>
        {label}
        {required && <span className="text-berry">*</span>}
      </label>
      {children}
      {hint && !error && (
        <p className="text-xs text-muted">{hint}</p>
      )}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-1 text-xs font-medium text-red-500"
          >
            <AlertCircle className="h-3 w-3 shrink-0" />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

const inputClass =
  "w-full h-11 rounded-lg border border-cream bg-milk px-4 text-sm text-espresso placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-crema/40 focus:border-crema transition-all duration-200";

export function AddShopForm() {
  const [state, formAction, isPending] = useActionState(
    addCoffeeShopAction,
    initialState
  );
  const [isOpen, setIsOpen] = useState(true);
  const [imagePreview, setImagePreview] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  // Reset on success
  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      setImagePreview("");
      setLat("");
      setLng("");
      setIsOpen(true);
    }
  }, [state.success]);

  function handleAutoLocate() {
    if (!navigator.geolocation) {
      setLocateError("Geolocation not supported.");
      return;
    }
    setLocating(true);
    setLocateError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLng(pos.coords.longitude.toFixed(6));
        setLocating(false);
      },
      () => {
        setLocateError("Could not get location. Enter coordinates manually.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  if (state.success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-5 rounded-2xl border border-green-200 bg-green-50 px-8 py-12 text-center"
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <CheckCircle2 className="h-8 w-8 text-green-600" />
        </div>
        <div>
          <h2 className="font-display text-2xl text-espresso">
            Coffee shop added!
          </h2>
          <p className="mt-2 text-sm text-muted">
            Your submission has been saved and will appear in the directory
            shortly.
          </p>
        </div>
        <div className="flex gap-3">
          <Button href="/directory" variant="ghost">
            Browse directory
          </Button>
          <Button
            type="button"
            onClick={() => {
              // reset success state by re-triggering a no-op action
              window.location.reload();
            }}
          >
            Add another
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-6">
      {/* Global error */}
      <AnimatePresence>
        {state.error && !state.fieldErrors && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
            <p className="text-sm text-red-700">{state.error}</p>
            {state.requiresSignIn ? (
              <Link href="/auth/setup" className="mt-1 inline-block text-sm font-semibold text-berry underline underline-offset-4">
                Sign in with Google
              </Link>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Name ── */}
      <Field
        id="name"
        label="Shop Name"
        required
        icon={<Coffee className="h-3.5 w-3.5" />}
        error={state.fieldErrors?.name?.[0]}
      >
        <input
          id="name"
          name="name"
          type="text"
          required
          placeholder="e.g. The Espresso Room"
          className={inputClass}
          aria-describedby="name-error"
        />
      </Field>

      {/* ── Address ── */}
      <Field
        id="address"
        label="Address"
        required
        icon={<MapPin className="h-3.5 w-3.5" />}
        hint="Include city and country at the end, e.g. 71 Great Russell St, London, United Kingdom"
        error={state.fieldErrors?.address?.[0]}
      >
        <textarea
          id="address"
          name="address"
          required
          rows={2}
          placeholder="71 Great Russell St, Bloomsbury, London, United Kingdom"
          className="w-full resize-none rounded-lg border border-cream bg-milk px-4 py-3 text-sm text-espresso placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-crema/40 focus:border-crema transition-all duration-200"
        />
      </Field>

      {/* ── Coordinates ── */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-sm font-semibold text-espresso">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-crema/30 text-[#8e5c2a]">
              <Navigation className="h-3.5 w-3.5" />
            </span>
            Coordinates
            <span className="text-berry">*</span>
          </span>
          <button
            type="button"
            onClick={handleAutoLocate}
            disabled={locating}
            className="inline-flex items-center gap-1.5 rounded-full border border-crema/50 bg-crema/20 px-3 py-1 text-xs font-semibold text-roast hover:bg-crema/40 transition-colors disabled:opacity-60"
          >
            {locating ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Navigation className="h-3 w-3" />
            )}
            Use my location
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            id="latitude"
            label="Latitude"
            required
            icon={<span className="text-[10px] font-bold">LAT</span>}
            error={state.fieldErrors?.latitude?.[0]}
          >
            <input
              id="latitude"
              name="latitude"
              type="number"
              step="any"
              required
              placeholder="10.8505"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field
            id="longitude"
            label="Longitude"
            required
            icon={<span className="text-[10px] font-bold">LNG</span>}
            error={state.fieldErrors?.longitude?.[0]}
          >
            <input
              id="longitude"
              name="longitude"
              type="number"
              step="any"
              required
              placeholder="76.2711"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>
        {locateError && (
          <p className="text-xs font-medium text-red-500">{locateError}</p>
        )}
      </div>

      {/* ── Image URL ── */}
      <Field
        id="image_url"
        label="Image URL"
        icon={<ImageIcon className="h-3.5 w-3.5" />}
        hint="Paste a direct image link (Unsplash, etc.)"
        error={state.fieldErrors?.image_url?.[0]}
      >
        <input
          id="image_url"
          name="image_url"
          type="url"
          placeholder="https://images.unsplash.com/photo-..."
          className={inputClass}
          onChange={(e) => setImagePreview(e.target.value)}
        />
      </Field>

      {/* Image preview */}
      <AnimatePresence>
        {imagePreview && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden rounded-xl border border-cream"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imagePreview}
              alt="Preview"
              className="h-44 w-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Rating & Is Open ── */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id="rating"
          label="Rating"
          icon={<Star className="h-3.5 w-3.5" />}
          hint="0.0 – 5.0"
          error={state.fieldErrors?.rating?.[0]}
        >
          <input
            id="rating"
            name="rating"
            type="number"
            step="0.1"
            min="0"
            max="5"
            placeholder="4.2"
            className={inputClass}
          />
        </Field>

        <Field
          id="is_open"
          label="Currently Open"
          icon={<Wifi className="h-3.5 w-3.5" />}
          error={state.fieldErrors?.is_open?.[0]}
        >
          <div className="flex h-11 items-center">
            <button
              type="button"
              role="switch"
              aria-checked={isOpen}
              onClick={() => setIsOpen(!isOpen)}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crema ${
                isOpen ? "bg-green-500" : "bg-gray-300"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 rounded-full bg-white shadow-md ring-0 transition-transform duration-200 ${
                  isOpen ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
            <span className="ml-3 text-sm font-medium text-espresso">
              {isOpen ? "Open now" : "Closed"}
            </span>
            {/* Hidden input that carries the value */}
            <input type="hidden" name="is_open" value={isOpen ? "true" : "false"} />
          </div>
        </Field>
      </div>

      {/* Submit */}
      <div className="flex items-center justify-end gap-3 border-t border-cream pt-5">
        <Button href="/directory" variant="ghost" type="button">
          Cancel
        </Button>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-espresso px-6 text-sm font-semibold text-crema shadow-sm transition-all hover:bg-[#3a2820] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Coffee className="h-4 w-4" />
              Add Coffee Shop
            </>
          )}
        </button>
      </div>
    </form>
  );
}

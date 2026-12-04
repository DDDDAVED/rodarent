"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Input, Label, Select } from "@/components/ui/primitives";

export function CatalogFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [transmission, setTransmission] = useState(
    searchParams.get("transmission") ?? ""
  );
  const [cc, setCc] = useState(searchParams.get("cc") ?? "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");
  const [sort, setSort] = useState(searchParams.get("sort") ?? "newest");

  function applyFilters(e?: React.FormEvent) {
    e?.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (transmission) params.set("transmission", transmission);
    if (cc) params.set("cc", cc);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (sort && sort !== "newest") params.set("sort", sort);
    router.push(`/motor${params.toString() ? `?${params.toString()}` : ""}`);
  }

  function resetFilters() {
    setQ("");
    setTransmission("");
    setCc("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    router.push("/motor");
  }

  return (
    <Card className="p-5">
      <form onSubmit={applyFilters} className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-navy">
          <SlidersHorizontal className="h-4 w-4" />
          <span>Filter &amp; Pencarian Armada</span>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Label htmlFor="q">Cari Merek / Model</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted" />
              <Input
                id="q"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Contoh: NMAX, Vario, Beat..."
                className="pl-9"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="transmission">Transmisi</Label>
            <Select
              id="transmission"
              value={transmission}
              onChange={(e) => setTransmission(e.target.value)}
            >
              <option value="">Semua</option>
              <option value="Automatic">Automatic (Matic)</option>
              <option value="Manual">Manual</option>
            </Select>
          </div>

          <div>
            <Label htmlFor="cc">Kapasitas Mesin</Label>
            <Select id="cc" value={cc} onChange={(e) => setCc(e.target.value)}>
              <option value="">Semua CC</option>
              <option value="small">&le; 125 cc</option>
              <option value="medium">126 – 160 cc</option>
              <option value="large">&gt; 160 cc</option>
            </Select>
          </div>

          <div>
            <Label htmlFor="minPrice">Harga Min (Rp)</Label>
            <Input
              id="minPrice"
              type="number"
              min={0}
              step={5000}
              placeholder="50000"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="maxPrice">Harga Maks (Rp)</Label>
            <Input
              id="maxPrice"
              type="number"
              min={0}
              step={5000}
              placeholder="250000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3.5">
          <div className="flex items-center gap-2.5">
            <label htmlFor="sort" className="text-xs font-semibold text-muted">
              Urutkan:
            </label>
            <Select
              id="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-9 w-48 text-xs"
            >
              <option value="newest">Terbaru</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="price_desc">Harga Tertinggi</option>
              <option value="rating">Rating Tertinggi</option>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={resetFilters}
              className="gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Terapkan Filter
            </Button>
          </div>
        </div>
      </form>
    </Card>
  );
}

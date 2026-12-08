#!/usr/bin/env python3
"""Summarise union-wise vegetation cover for Madaripur district.

Reads data/vegetation_cover_union_madaripur.csv and writes
  results/summary_by_upazila.csv    (area-weighted cover per upazila and for the district)
  results/vegetation_cover_by_union.png (bar chart of all unions)

Usage:  python scripts/summarize_results.py
"""
import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSV = os.path.join(ROOT, "data", "vegetation_cover_union_madaripur.csv")
OUT = os.path.join(ROOT, "results")


def summarise(df):
    g = df.groupby("UPAZILA").agg(unions=("UNION", "count"), area_km2=("area_km2", "sum"),
                                  area_ha=("area_ha", "sum"), veg_area_ha=("veg_area_ha", "sum"))
    g.loc["MADARIPUR DISTRICT"] = [len(df), df.area_km2.sum(), df.area_ha.sum(), df.veg_area_ha.sum()]
    g["veg_cover_pct"] = g.veg_area_ha / g.area_ha * 100
    return g.drop(columns="area_ha").round(2)


def chart(df, path):
    d = df.sort_values("veg_cover_pct")
    colors = {u: c for u, c in zip(sorted(df.UPAZILA.unique()), ["#1b9e77", "#d95f02", "#7570b3", "#e7298a"])}
    fig, ax = plt.subplots(figsize=(8, 12))
    ax.barh(d.UNION, d.veg_cover_pct, color=[colors[u] for u in d.UPAZILA])
    ax.axvline(df.veg_area_ha.sum() / df.area_ha.sum() * 100, color="black", ls="--", lw=1)
    ax.set_xlabel("Vegetation cover (% of union area, cropland excluded)")
    ax.set_xlim(0, 100)
    ax.tick_params(axis="y", labelsize=7)
    handles = [plt.Rectangle((0, 0), 1, 1, color=c) for c in colors.values()]
    ax.legend(handles, colors.keys(), title="Upazila", loc="lower right")
    ax.set_title("Vegetation cover by union, Madaripur (dashed line = district value)")
    fig.tight_layout()
    fig.savefig(path, dpi=200)


if __name__ == "__main__":
    df = pd.read_csv(CSV)
    os.makedirs(OUT, exist_ok=True)
    s = summarise(df)
    s.to_csv(os.path.join(OUT, "summary_by_upazila.csv"))
    print(s.to_string())
    chart(df, os.path.join(OUT, "vegetation_cover_by_union.png"))
    print("written to", OUT)

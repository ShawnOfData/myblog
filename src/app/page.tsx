import React from "react";
import { getAllPosts } from "@/lib/posts";
import SpatialArchipelagoExperience from "@/engine/archipelago/SpatialArchipelagoExperience";

export default function HomePage() {
  const posts = getAllPosts();
  return <SpatialArchipelagoExperience posts={posts} />;
}

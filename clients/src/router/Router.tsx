import React from "react";
import { createBrowserRouter } from "react-router-dom";
import ListPostPage from "../components/ListPortPage";

export const router = createBrowserRouter([
  {
    path: "/list-post",
    element: <ListPostPage />,
  },
  {
    path: "/", // redirect to list-post (simple)
    element: <ListPostPage />,
  },
]);

import type { ReactNode } from 'react'
import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
  useSearchParams,
} from 'react-router'

import { LibraryProvider, useLibrary } from './data/library'
import { AuthProvider, useAuth } from './data/auth'
import { isValidShareToken } from './data/sharing'

import Home from './pages/Home'
import Login from './pages/Login'
import Collections from './pages/Collections'

import CollectionPage from './pages/CollectionPage'
import CollectionPreviewPage from './pages/CollectionPreviewPage'
import ImageEditPage from './pages/ImageEditPage'
import ImagePreviewPage from './pages/ImagePreviewPage'
import UploadImagesPage from './pages/UploadImagesPage'
import PurchasingPage from './pages/PurchasingPage'
import PurchasingPreviewPage from './pages/PurchasingPreviewPage'
import PurchaseHistoryPage from './pages/PurchaseHistoryPage'

function About() {
  return (
    <section>
      <h1>About</h1>
      <p>A second route, powered by React Router.</p>
    </section>
  )
}

function NotFound() {
  return (
    <section>
      <h1>Page not found</h1>
      <Link to="/">Return home</Link>
    </section>
  )
}

function RequirePhotographer({
  children,
}: {
  children: ReactNode
}) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from:
            location.pathname +
            location.search +
            location.hash,
        }}
      />
    )
  }

  return children
}

function CollectionPreviewAccess({
  children,
}: {
  children: ReactNode
}) {
  const { collectionId = '' } = useParams()
  const { getCollection } = useLibrary()
  const { isAuthenticated } = useAuth()
  const [searchParams] = useSearchParams()

  const collection = getCollection(collectionId)

  const hasSharedAccess = isValidShareToken(
    collectionId,
    searchParams.get('share')
  )

  if (
    collection?.isPrivate &&
    !isAuthenticated &&
    !hasSharedAccess
  ) {
    return (
      <RequirePhotographer>
        {children}
      </RequirePhotographer>
    )
  }

  return children
}

export default function App() {
  return (
    <LibraryProvider>
      <AuthProvider>
        <Routes>

          <Route path="/" element={<Home />} />

          <Route path="/about" element={<About />} />

          <Route path="/login" element={<Login key="login" />} />

          <Route path="/forgot-password" element={<Login key="forgot" mode="forgot" />} />

          <Route
            path="/purchasing"
            element={
              <RequirePhotographer>
                <PurchasingPage />
              </RequirePhotographer>
            }
          />

          <Route
            path="/purchasing/preview"
            element={<PurchasingPreviewPage />}
          />

          <Route
            path="/purchasing/history"
            element={
              <RequirePhotographer>
                <PurchaseHistoryPage />
              </RequirePhotographer>
            }
          />

          {/* Collections page */}
          <Route
            path="/collections"
            element={<Collections />}
          />

          {/* Collection editing */}
          <Route
            path="/collections/:collectionId"
            element={
              <RequirePhotographer>
                <CollectionPage />
              </RequirePhotographer>
            }
          />

          <Route
            path="/collections/:collectionId/images/:imageId"
            element={
              <RequirePhotographer>
                <ImageEditPage />
              </RequirePhotographer>
            }
          />

          <Route
            path="/collections/:collectionId/upload"
            element={
              <RequirePhotographer>
                <UploadImagesPage />
              </RequirePhotographer>
            }
          />

          {/* Collection preview */}
          <Route
            path="/collections/:collectionId/preview"
            element={
              <CollectionPreviewAccess>
                <CollectionPreviewPage />
              </CollectionPreviewAccess>
            }
          />

          {/* Individual image preview */}
          <Route
            path="/collections/:collectionId/preview/images/:imageId"
            element={
              <CollectionPreviewAccess>
                <ImagePreviewPage />
              </CollectionPreviewAccess>
            }
          />

          <Route path="*" element={<NotFound />} />

        </Routes>
      </AuthProvider>
    </LibraryProvider>
  )
}
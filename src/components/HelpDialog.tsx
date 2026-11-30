import Dialog from './Dialog'
import { PHOTOGRAPHER } from '../data/photographer'
import './HelpDialog.css'

type HelpTopic = {
  title: string
  tips: string[]
}

// Tips for the page the user is on; photographers and visitors see different pages, so they get different tips
function getPageHelp(pathname: string, isAuthenticated: boolean): HelpTopic {
  const segments = pathname.split('/').filter(Boolean)

  if (segments.length === 0) {
    return {
      title: 'Home',
      tips: [
        'The slideshow shows photos from the collections. Select "View collection" to open the one on screen.',
        'Use the sidebar on the left to browse Collections or Images for Purchase.',
      ],
    }
  }

  if (segments[0] === 'login' || segments[0] === 'forgot-password') {
    return {
      title: 'Logging in',
      tips: [
        'Photographers log in to edit collections, set prices and see sales.',
        'Visitors do not need an account: use the sidebar to browse collections and photos for sale.',
        'Forgot your password? Select "Forgot password?" to get a reset link by email.',
      ],
    }
  }

  if (segments[0] === 'purchasing' && segments[1] === 'history') {
    return {
      title: 'Sales history',
      tips: [
        'The totals at the top show how many images you have sold and your total sales.',
        'Use the date filter to narrow the transactions, or pick "Custom date range" to choose your own dates.',
        'Export CSV downloads the transactions currently shown, to open in a spreadsheet.',
      ],
    }
  }

  if (segments[0] === 'purchasing' && (segments[1] === 'preview' || !isAuthenticated)) {
    return {
      title: 'Images for purchase',
      tips: [
        'These are the photos you can buy, with their prices in Canadian dollars.',
        'Select a photo to see it larger, then select Inquire to contact the photographer about buying it.',
        ...(isAuthenticated ? ['This is what customers see. Select "Exit preview" to go back to editing.'] : []),
      ],
    }
  }

  if (segments[0] === 'purchasing') {
    return {
      title: 'Images for purchase',
      tips: [
        'To sell a photo, select it under "Not available for purchase", set its price, then select Save changes.',
        'Change a price by typing in the box under the photo. Prices are in Canadian dollars, such as 25 or 25.50.',
        '"Remove from sale" only takes the photo off sale. It stays in its collection.',
        'Select a photo that is for sale to edit its details. "Back" brings you back here.',
        'Nothing changes for customers until you select Save changes. Preview shows the page the way they see it.',
      ],
    }
  }

  if (segments[0] === 'collections' && !segments[1]) {
    return {
      title: 'Collections',
      tips: isAuthenticated
        ? [
            'Select a collection to edit its name, description, privacy and photos.',
            'Select "Add collection" to create a new one.',
            'Preview shows only the public collections, the way visitors see this page.',
          ]
        : ['Select a collection to see its photos.'],
    }
  }

  if (segments[0] === 'collections' && segments[2] === 'upload') {
    return {
      title: 'Uploading images',
      tips: [
        'Drag photos onto the drop area, or select "Select files" to choose them from your computer.',
        'Remove any photo from the list before uploading if you picked it by mistake.',
        'Uploaded photos are added to this collection.',
      ],
    }
  }

  if (segments[0] === 'collections' && segments[2] === 'images') {
    return {
      title: 'Editing a photo',
      tips: [
        'Select the title or description to edit it.',
        'Turn on "For sale" and enter a price to offer this photo to customers.',
        'Use the arrows, or the left and right arrow keys, to move between photos in the collection.',
        'Select Save changes when you are done. If you leave first, you will be asked whether to save.',
        'Preview shows the photo the way visitors see it.',
      ],
    }
  }

  if (segments[0] === 'collections' && segments[2] === 'preview' && segments[3] === 'images') {
    return {
      title: 'Viewing a photo',
      tips: [
        'Use the arrows, or the left and right arrow keys, to move between photos.',
        'Select the photo to see it full screen. Select it again to zoom in.',
        'If the photo has a price, select Inquire to contact the photographer about buying it.',
      ],
    }
  }

  if (segments[0] === 'collections' && segments[2] === 'preview') {
    return {
      title: 'Viewing a collection',
      tips: [
        'Select any photo to see it larger, with its details and price.',
        ...(isAuthenticated ? ['This is what visitors see. Select "Exit preview" to go back to editing.'] : []),
      ],
    }
  }

  if (segments[0] === 'collections') {
    return {
      title: 'Editing a collection',
      tips: [
        'Select the name or description to edit it, then select Save changes.',
        'Select a photo to edit its details or price. Use the + tile to upload more photos.',
        'Turn on Private to hide the collection from the public collections page. "Share collection" gives you a link that still opens it.',
        'The trash can deletes a photo from your library for good.',
        'Preview shows the collection the way visitors see it.',
      ],
    }
  }

  return {
    title: 'This page',
    tips: ['Use the sidebar on the left to go to another page.'],
  }
}

type HelpDialogProps = {
  open: boolean
  pathname: string
  isAuthenticated: boolean
  onClose: () => void
}

export default function HelpDialog({ open, pathname, isAuthenticated, onClose }: HelpDialogProps) {
  const page = getPageHelp(pathname, isAuthenticated)

  return (
    <Dialog
      open={open}
      title="Help"
      className="help-dialog"
      onClose={onClose}
      actions={
        <button type="button" className="btn" onClick={onClose}>
          Got it
        </button>
      }
    >
      <section className="help-section">
        <h3>{page.title}</h3>
        <ul>
          {page.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>

      <section className="help-section">
        <h3>Getting around</h3>
        <ul>
          <li>Hover over the sidebar on the left to see the page names.</li>
          <li>The links at the top of the page show where you are. Select one to go back to it.</li>
          {isAuthenticated ? (
            <li>
              Changes are not saved until you select Save changes. The status next to it tells you if anything is
              unsaved.
            </li>
          ) : (
            <li>
              Questions about a photo? Email {PHOTOGRAPHER.name} at{' '}
              <a href={`mailto:${PHOTOGRAPHER.email}`}>{PHOTOGRAPHER.email}</a>.
            </li>
          )}
        </ul>
      </section>
    </Dialog>
  )
}

import type { ContactLinkId } from '../lib/content';
import { cx } from '../lib/cx';
import styles from './ProfileMark.module.css';

export default function ProfileMark({ id }: { id: ContactLinkId }) {
  return <span aria-hidden="true" className={cx(styles.mark, styles[id])} />;
}

import { mount } from 'svelte';
import './app.css';
import App from './App.svelte';

import '@fontsource/roboto/400.css';
import '@fontsource/roboto/400-italic.css';
import '@fontsource/roboto/700.css';

mount(App, { target: document.getElementById('app') });

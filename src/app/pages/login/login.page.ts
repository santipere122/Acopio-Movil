import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from 'src/app/services/auth';
import { addIcons } from 'ionicons';


@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonicModule, FormsModule, CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class LoginPage {

  username: string = '';
  password: string = '';
  showPassword: boolean = false;   // toggle mostrar contraseña
  rememberUser: boolean = false;   // checkbox recordar usuario

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ionViewWillEnter() {
    // Cargar usuario guardado si existe
    const savedUser = localStorage.getItem('savedUsername');
    if (savedUser) {
      this.username = savedUser;
      this.rememberUser = true;
    }

    this.password = '';
    this.showPassword = false;
  }

togglePassword() {
  this.showPassword = !this.showPassword;
}


  login() {
  if (!this.username || !this.password) {
    alert('Por favor, ingresa usuario y contraseña');
    return;
  }

  // Debug rápido (para confirmar que entra aquí)
  console.log('Intentando login con:', this.username);

  this.authService.login(this.username, this.password).subscribe({
    next: (resp) => {
      console.log('RESPUESTA LOGIN:', resp);

      if (!resp || !resp.token) {
        alert('Credenciales incorrectas');
        return;
      }

      const role = (resp.role || '').toString().trim().toLowerCase();
      const esChofer = role === 'chofer';
      const esAdmin = role === 'admin' || role === 'administrador';

      if (!esChofer && !esAdmin) {
        alert('No tienes permisos para usar esta app');
        return;
      }

      localStorage.setItem('token', resp.token);
      localStorage.setItem('role', resp.role);

      if (resp.id_chofer != null) localStorage.setItem('id_chofer', String(resp.id_chofer));
      if (resp.id_camion != null) localStorage.setItem('id_camion', String(resp.id_camion));

      if (this.rememberUser) localStorage.setItem('savedUsername', this.username);
      else localStorage.removeItem('savedUsername');

      this.router.navigate([esAdmin ? '/admin-tabs' : '/tabs']);
    },

    error: (err) => {
      console.log('ERROR LOGIN:', err);

      const msg =
        err?.error?.message ||
        err?.message ||
        (typeof err === 'string' ? err : JSON.stringify(err));

      alert('FALLÓ LOGIN: ' + msg);
    },

    complete: () => {
      console.log('Login request complete');
    }
  });
}

}

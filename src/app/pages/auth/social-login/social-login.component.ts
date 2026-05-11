import { Component } from '@angular/core';

import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-social-login',
  imports: [TranslateModule],
  templateUrl: './social-login.component.html',
  styleUrl: './social-login.component.scss'
})
export class SocialLoginComponent {

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
  ){
  }

  async onGoogleSignIn() {
    console.log('CLICK');
  try {
    await this.authService.signInWithGoogle();
    

    this.router.navigate(
        [{ outlets: { modal: null } }],
        { relativeTo: this.route.parent, queryParamsHandling: 'preserve' }
      );  

  } catch (error) {
    console.error('Google bejelentkezés hiba:', error);
  }
}

}

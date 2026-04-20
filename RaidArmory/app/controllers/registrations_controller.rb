class RegistrationsController < ApplicationController
  def new
    @user = User.new
  end

  def create
    @user = User.new(user_params)
    if @user.save
      @user.create_dungeon_progress
      @user.create_great_hall_bonus
      session[:user_id] = @user.id
      redirect_to dashboard_root_path, notice: "Welcome to RaidArmory, #{@user.username}!"
    else
      render :new, status: :unprocessable_entity
    end
  end

  private

  def user_params
    params.require(:user).permit(:email, :username, :password, :password_confirmation)
  end
end
